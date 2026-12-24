/**
 * Exact watercolor & hand-drawn ink palette inspired by the reference illustrations.
 */
export const PALETTE = {
  paper: '#f5ebd8',
  paperLight: '#faf3e4',
  paperEdge: '#e6d8be',
  ink: '#261b15',
  inkSoft: '#463329',

  // Red panda fur (Drawing 24 & 23)
  pandaOrange: '#df6027',
  pandaOrangeLight: '#ec7c40',
  pandaOrangeDeep: '#c2491b',
  pandaBrown: '#4b2a1c',
  pandaBrownDark: '#331b11',
  pandaCream: '#f6ebd7',
  pandaBlush: '#e89588',

  // Second panda subtle variation (still matches reference)
  panda2Orange: '#d45424',
  panda2OrangeLight: '#e6723a',
  panda2Brown: '#422316',

  // Night sky & accents (Drawing 23)
  nightWash: '#aab6ca',
  nightWashDeep: '#7f91af',
  nightWashDark: '#4a5a78',
  moonYellow: '#f2d96b',
  starYellow: '#f5d963',

  // Flora (Drawing 24 & 23)
  grassGreen: '#8ea867',
  grassLight: '#b4c68e',
  grassDark: '#698249',
  flowerPink: '#e69ea4',
  flowerBlue: '#8ab4d1',
  flowerCream: '#f5e4c2',

  // Cozy December Christmas house
  wallWarm: '#efe1c8',
  wallShade: '#e0cdb0',
  woodWarm: '#8d5b3e',
  woodDark: '#5b3926',
  woodLight: '#b8835b',
  rugRed: '#b4483a',
  rugCream: '#efe1c4',
  sofaSage: '#7b8f74',
  sofaShade: '#5d6e57',
  treeGreen: '#4f734e',
  treeGreenLight: '#6e9467',
  xmasRed: '#c94a3d',
  xmasGold: '#e7bd5c',
  xmasCream: '#f7ecda',
  fireOrange: '#f08b36',
  fireYellow: '#f7cf6c',
  fireRed: '#cf502b',
  hearthStone: '#9e9285',
  hearthStoneDark: '#786d62',
};

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function lerpColorHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(ca.r + (cb.r - ca.r) * k);
  const g = Math.round(ca.g + (cb.g - ca.g) * k);
  const bl = Math.round(ca.b + (cb.b - ca.b) * k);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
}

export function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
