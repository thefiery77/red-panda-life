/**
 * Distinct personality profiles for Stella (♀) and Luna (♂).
 * Drives their autonomous Utility AI choices, need decay rates, and favorite activities.
 */
export const PERSONALITIES = {
  stella: {
    id: 'stella',
    name: 'Stella',
    gender: '♀',
    traitsLabel: 'Dolce · Ama leggere, il camino, stare vicino a Luna e i pisolini',
    decay: {
      energy: 1.05,    // Tires a little faster — loves cozy naps!
      hunger: 0.72,
      affection: 1.15, // Craves staying close to Luna
      fun: 0.65,
      comfort: 1.1,    // Loves fireplace warmth
    },
    favorites: {
      reading: 1.55,
      fireplaceWarm: 1.85,
      cuddle: 1.8,
      kiss: 1.45,
      nap: 1.65,
      gaming: 0.25,
      drawing: 0.55,
      watchMovie: 1.25,
      snack: 1.1,
      playStretchWave: 0.85,
      stargaze: 1.2,
    },
  },
  luna: {
    id: 'luna',
    name: 'Luna',
    gender: '♂',
    traitsLabel: 'Creativo · Ama i videogiochi, leggere e disegnare',
    decay: {
      energy: 0.82,
      hunger: 0.85,
      affection: 0.85,
      fun: 1.25,       // Gets bored faster — loves gaming & drawing!
      comfort: 0.75,
    },
    favorites: {
      gaming: 1.95,
      reading: 1.6,
      drawing: 1.85,
      playStretchWave: 1.15,
      watchMovie: 1.2,
      cuddle: 1.2,
      kiss: 1.2,
      fireplaceWarm: 0.9,
      nap: 0.85,
      snack: 1.15,
      stargaze: 1.35,
    },
  },
};

export function computeMood(needs, isSleeping = false, gender = '♀') {
  const f = gender === '♀';
  if (isSleeping) return { label: f ? 'Addormentata' : 'Addormentato', icon: '💤' };
  if (needs.energy < 28) return { label: f ? 'Assonnata' : 'Assonnato', icon: '😴' };
  if (needs.hunger < 30) return { label: f ? 'Affamata' : 'Affamato', icon: '🍎' };
  if (needs.affection < 32) return { label: f ? 'Cerca coccole' : 'Cerca coccole', icon: '🧡' };
  if (needs.fun < 32) return { label: f ? 'Un po’ annoiata' : 'Cerca giochi', icon: '🎮' };
  if (needs.affection > 85 && needs.comfort > 78) return { label: f ? 'Coccolosa' : 'Felicissimo', icon: '💕' };
  if (needs.fun > 82) return { label: f ? 'Ispirata' : 'Ispirato', icon: '✨' };
  if (needs.comfort > 82) return { label: f ? 'Rilassata' : 'Rilassato', icon: '☁️' };
  return { label: f ? 'Serena' : 'Sereno', icon: '😊' };
}
