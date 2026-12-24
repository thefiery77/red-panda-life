/**
 * Ultra-modular activity definitions.
 * Adding a new behavior is as simple as adding a new entry here!
 */
export const DEFAULT_ACTIVITIES = [
  {
    id: 'cuddle',
    label: 'Si coccolano sul morbido',
    duration: [9, 14],
    sceneTypes: ['christmas-house', 'outdoor', 'orchard-garden', 'bedroom', 'kitchen', 'onsen', 'veranda', 'anniversary'],
    setup({ pandas, scene }) {
      const a = scene.id === 'christmas-house'
        ? scene.getAnchor('sofaLeft')
        : scene.id === 'bedroom'
          ? scene.getAnchor('bedLeft')
          : scene.getAnchor('centerLeft');
      const b = scene.id === 'christmas-house'
        ? scene.getAnchor('sofaRight')
        : scene.id === 'bedroom'
          ? scene.getAnchor('bedRight')
          : scene.getAnchor('centerRight');
      const mid = (a.x + b.x) / 2;
      pandas[0].moveTo(mid - 0.56, a.y);
      pandas[1].moveTo(mid + 0.56, b.y);
      return {
        poses: ['cuddle', 'cuddle'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 2.8,
      };
    },
  },
  {
    id: 'kiss',
    label: 'Si danno un dolce bacino',
    duration: [7, 10],
    sceneTypes: ['christmas-house', 'outdoor', 'orchard-garden', 'bedroom', 'kitchen', 'onsen', 'veranda', 'anniversary'],
    setup({ pandas, scene }) {
      const a = scene.id === 'christmas-house'
        ? scene.getAnchor('sofaLeft')
        : scene.id === 'bedroom'
          ? scene.getAnchor('bedLeft')
          : scene.getAnchor('centerLeft');
      const b = scene.id === 'christmas-house'
        ? scene.getAnchor('sofaRight')
        : scene.id === 'bedroom'
          ? scene.getAnchor('bedRight')
          : scene.getAnchor('centerRight');
      const mid = (a.x + b.x) / 2;
      pandas[0].moveTo(mid - 0.52, a.y);
      pandas[1].moveTo(mid + 0.52, b.y);
      return {
        poses: ['kiss', 'kiss'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 1.8,
      };
    },
  },
  {
    id: 'watchMovie',
    label: 'Guardano un film insieme',
    duration: [12, 18],
    sceneTypes: ['christmas-house'],
    setup({ pandas, scene }) {
      const p0 = scene.getAnchor('sofaLeft');
      const p1 = scene.getAnchor('sofaRight');
      pandas[0].moveTo(p0.x, p0.y);
      pandas[1].moveTo(p1.x, p1.y);
      return {
        poses: ['watchTV', 'watchTV'],
        facing: [true, true],
        emote: 'note',
        emoteEvery: 4.5,
      };
    },
  },
  {
    id: 'fireplaceWarm',
    label: 'Si scaldano davanti al camino',
    duration: [10, 15],
    sceneTypes: ['christmas-house'],
    setup({ pandas, scene }) {
      const a = scene.getAnchor('fireLeft');
      const b = scene.getAnchor('fireRight');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['cuddle', 'stretch'],
        facing: [false, false],
        emote: 'sparkle',
        emoteEvery: 3.6,
      };
    },
  },
  {
    id: 'playStretchWave',
    label: 'Giocano felici insieme',
    duration: [9, 13],
    sceneTypes: ['christmas-house', 'outdoor', 'orchard-garden'],
    setup({ pandas, scene }) {
      const a = scene.id === 'christmas-house' ? scene.getAnchor('rugLeft') : scene.getAnchor('left');
      const b = scene.id === 'christmas-house' ? scene.getAnchor('rugRight') : scene.getAnchor('right');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['stretch', 'armsUp'],
        facing: [true, true],
        emote: 'sparkle',
        emoteEvery: 3.2,
      };
    },
  },
  {
    id: 'stargaze',
    label: 'Guardano la luna e le stelle',
    duration: [11, 16],
    sceneTypes: ['outdoor', 'orchard-garden'],
    setup({ pandas, scene }) {
      const a = scene.getAnchor('stargazeLeft');
      const b = scene.getAnchor('stargazeRight');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['sitBack', 'sitBack'],
        facing: [true, false],
        emote: 'sparkle',
        emoteEvery: 4.8,
      };
    },
  },
  {
    id: 'walkTogether',
    label: 'Passeggiano insieme',
    duration: [8, 12],
    sceneTypes: ['outdoor', 'orchard-garden'],
    setup({ pandas, scene }) {
      const b = scene.bounds;
      const destX = b.minX + 1.5 + Math.random() * (b.maxX - b.minX - 3.0);
      const destY = b.minY + 0.35 + Math.random() * (b.maxY - b.minY - 0.6);
      pandas[0].moveTo(destX - 0.75, destY);
      pandas[1].moveTo(destX + 0.75, destY);
      return {
        poses: ['stand', 'stand'],
        facing: [true, false],
        emote: null,
        emoteEvery: 0,
      };
    },
  },
  {
    id: 'nap',
    label: 'Dormono insieme',
    duration: [12, 18],
    sceneTypes: ['christmas-house', 'outdoor', 'orchard-garden', 'bedroom', 'veranda'],
    setup({ pandas, scene }) {
      const spot = scene.getAnchor('napSpot');
      pandas[0].moveTo(spot.x - 0.58, spot.y);
      pandas[1].moveTo(spot.x + 0.58, spot.y);
      return {
        poses: ['sleep', 'sleep'],
        facing: [true, false],
        emote: 'zzz',
        emoteEvery: 2.5,
      };
    },
  },
  {
    id: 'snack',
    label: 'Sgranocchiano frutta e bambù',
    duration: [8, 11],
    sceneTypes: ['christmas-house', 'outdoor', 'orchard-garden', 'kitchen'],
    setup({ pandas, scene }) {
      const spot = scene.getAnchor('snackSpot');
      pandas[0].moveTo(spot.x - 0.85, spot.y);
      pandas[1].moveTo(spot.x + 0.85, spot.y);
      return {
        poses: ['eat', 'eat'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 3.4,
      };
    },
  },
  {
    id: 'reading',
    label: 'Legge un libro',
    solo: true,
    duration: [11, 16],
    sceneTypes: ['christmas-house', 'outdoor', 'orchard-garden', 'bedroom'],
    effectDelta: { fun: 12, comfort: 16, energy: -3 },
    statKey: 'books',
    emote: 'book',
    emoteEvery: 4.6,
    pose: 'reading',
  },
  {
    id: 'gaming',
    label: 'Gioca ai videogiochi',
    solo: true,
    duration: [11, 16],
    sceneTypes: ['christmas-house', 'bedroom'],
    effectDelta: { fun: 26, energy: -7, comfort: 6 },
    statKey: 'games',
    emote: 'gamepad',
    emoteEvery: 4.2,
    pose: 'gaming',
  },
  {
    id: 'drawing',
    label: 'Disegna sul quaderno',
    solo: true,
    duration: [11, 16],
    sceneTypes: ['christmas-house', 'outdoor', 'orchard-garden'],
    effectDelta: { fun: 22, comfort: 12, energy: -4 },
    statKey: 'drawings',
    emote: 'pencil',
    emoteEvery: 4.4,
    pose: 'drawing',
  },
  {
    id: 'dinnerPizza',
    label: 'Mangiano una pizza insieme 🍕',
    duration: [10, 14],
    sceneTypes: ['pizzeria', 'kitchen', 'christmas-house'],
    setup({ pandas, scene }) {
      const spot = scene.getAnchor('snackSpot');
      pandas[0].moveTo(spot.x - 0.85, spot.y);
      pandas[1].moveTo(spot.x + 0.85, spot.y);
      return {
        poses: ['eatPizza', 'eatPizza'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 3.0,
      };
    },
  },
  {
    id: 'dinnerBurger',
    label: 'Mangiano un hamburger insieme 🍔',
    duration: [10, 14],
    sceneTypes: ['burgeria', 'kitchen', 'christmas-house'],
    setup({ pandas, scene }) {
      const spot = scene.getAnchor('snackSpot');
      pandas[0].moveTo(spot.x - 0.85, spot.y);
      pandas[1].moveTo(spot.x + 0.85, spot.y);
      return {
        poses: ['eatBurger', 'eatBurger'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 3.0,
      };
    },
  },
  {
    id: 'cookTogether',
    label: 'Cucinano insieme 👩‍🍳👨‍🍳',
    duration: [11, 16],
    sceneTypes: ['kitchen'],
    setup({ pandas, scene }) {
      const a = scene.getAnchor('centerLeft');
      const b = scene.getAnchor('centerRight');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['cooking', 'cooking'],
        facing: [true, false],
        emote: 'sparkle',
        emoteEvery: 3.2,
      };
    },
  },
  {
    id: 'dinnerSushi',
    label: 'Mangiano sushi insieme 🍣',
    duration: [10, 14],
    sceneTypes: ['sushi'],
    setup({ pandas, scene }) {
      const spot = scene.getAnchor('snackSpot');
      pandas[0].moveTo(spot.x - 0.85, spot.y);
      pandas[1].moveTo(spot.x + 0.85, spot.y);
      return {
        poses: ['eatSushi', 'eatSushi'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 3.0,
      };
    },
  },
  {
    id: 'cityWalk',
    label: 'Passeggiano lungo il fiume in città',
    duration: [9, 13],
    sceneTypes: ['city'],
    setup({ pandas, scene }) {
      const b = scene.bounds;
      const destX = b.minX + 1.6 + Math.random() * (b.maxX - b.minX - 3.2);
      const destY = b.minY + 0.25 + Math.random() * (b.maxY - b.minY - 0.45);
      pandas[0].moveTo(destX - 0.72, destY);
      pandas[1].moveTo(destX + 0.72, destY);
      return {
        poses: ['stand', 'stand'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 4.5,
      };
    },
  },
  {
    id: 'watchFireworks',
    label: 'Guardano i fuochi d’artificio 🎆',
    duration: [16, 22],
    sceneTypes: ['city'],
    setup({ pandas, scene }) {
      const a = scene.getAnchor('stargazeLeft');
      const b = scene.getAnchor('stargazeRight');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['sitBack', 'sitBack'],
        facing: [true, false],
        emote: 'sparkle',
        emoteEvery: 3.2,
      };
    },
  },
  {
    id: 'listenMusic',
    label: 'Ascolta la musica 🎧',
    solo: true,
    duration: [20, 32],
    sceneTypes: ['christmas-house', 'bedroom', 'veranda', 'outdoor', 'orchard-garden'],
    effectDelta: { fun: 16, comfort: 18, energy: 2 },
    emote: 'note',
    emoteEvery: 3.8,
    pose: 'music',
  },
  {
    id: 'danceTogether',
    label: 'Ballano insieme 💃🕺',
    duration: [16, 24],
    sceneTypes: ['christmas-house', 'kitchen', 'outdoor', 'orchard-garden'],
    setup({ pandas, scene }) {
      const a = scene.id === 'christmas-house' ? scene.getAnchor('rugLeft') : scene.getAnchor('centerLeft');
      const b = scene.id === 'christmas-house' ? scene.getAnchor('rugRight') : scene.getAnchor('centerRight');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['armsUp', 'armsUp'],
        facing: [true, false],
        emote: 'note',
        emoteEvery: 2.8,
      };
    },
  },
  {
    id: 'teaTime',
    label: 'Bevono una tisana calda ☕',
    duration: [18, 28],
    sceneTypes: ['christmas-house', 'kitchen', 'veranda'],
    setup({ pandas, scene }) {
      const a = scene.id === 'christmas-house' ? scene.getAnchor('sofaLeft') : scene.getAnchor('centerLeft');
      const b = scene.id === 'christmas-house' ? scene.getAnchor('sofaRight') : scene.getAnchor('centerRight');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['tea', 'tea'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 4.2,
      };
    },
  },
  {
    id: 'groomEachOther',
    label: 'Si coccolano dolcemente 🧡',
    duration: [18, 26],
    sceneTypes: ['christmas-house', 'bedroom', 'veranda', 'onsen', 'outdoor'],
    setup({ pandas, scene }) {
      const a = scene.id === 'christmas-house'
        ? scene.getAnchor('sofaLeft')
        : scene.id === 'bedroom'
          ? scene.getAnchor('bedLeft')
          : scene.getAnchor('centerLeft');
      const b = scene.id === 'christmas-house'
        ? scene.getAnchor('sofaRight')
        : scene.id === 'bedroom'
          ? scene.getAnchor('bedRight')
          : scene.getAnchor('centerRight');
      const mid = (a.x + b.x) / 2;
      pandas[0].moveTo(mid - 0.56, a.y);
      pandas[1].moveTo(mid + 0.56, b.y);
      return {
        poses: ['cuddle', 'cuddle'],
        facing: [true, false],
        emote: 'heart',
        emoteEvery: 3.4,
      };
    },
  },
  {
    id: 'cloudWatch',
    label: 'Guardano le nuvole insieme ☁️',
    duration: [18, 28],
    sceneTypes: ['outdoor', 'orchard-garden', 'veranda'],
    setup({ pandas, scene }) {
      const a = scene.getAnchor('stargazeLeft') || scene.getAnchor('centerLeft');
      const b = scene.getAnchor('stargazeRight') || scene.getAnchor('centerRight');
      pandas[0].moveTo(a.x, a.y);
      pandas[1].moveTo(b.x, b.y);
      return {
        poses: ['sitBack', 'sitBack'],
        facing: [true, false],
        emote: 'sparkle',
        emoteEvery: 4.8,
      };
    },
  },
];
