// The same local calendar date always produces the same palette.
// Keep all surface and text colors here so the canvas and CSS stay in sync.
export const palettes = [
  { id: 'ember', name: 'Ember', description: 'Charcoal & copper', background: '#151412', surface: '#1c1b18', raised: '#292621', ink: '#eeeae2', muted: '#b2aca2', accent: '#eda37d', secondary: '#d9c3a7', hue: 23, saturation: 35 },
  { id: 'tide', name: 'Tide', description: 'Ink & sea glass', background: '#111719', surface: '#182023', raised: '#243034', ink: '#e9f0ef', muted: '#a5b8bb', accent: '#91c9cb', secondary: '#bed7d7', hue: 185, saturation: 28 },
  { id: 'moss', name: 'Moss', description: 'Forest & soft gold', background: '#141713', surface: '#1c211b', raised: '#293128', ink: '#edf0e5', muted: '#afb9a7', accent: '#c6cc91', secondary: '#c2d0b5', hue: 83, saturation: 25 },
  { id: 'cobalt', name: 'Cobalt', description: 'Graphite & blue', background: '#13161d', surface: '#1a1f28', raised: '#272f3d', ink: '#e9edf5', muted: '#acb5c9', accent: '#9cb7ed', secondary: '#c3cee5', hue: 220, saturation: 36 },
  { id: 'clay', name: 'Clay', description: 'Oxblood & rose', background: '#1a1315', surface: '#241b1e', raised: '#35272c', ink: '#f2e9e6', muted: '#c1acb0', accent: '#dfa6a0', secondary: '#e2c6b9', hue: 354, saturation: 27 },
];

export const THEME_STORAGE_KEY = 'sr-portfolio-palette';
export const validPreference = value => value === 'daily' || palettes.some(palette => palette.id === value) ? value : 'daily';

export function dailyPalette(date = new Date()) {
  // UTC arithmetic on local date parts avoids DST's 23/25-hour days.
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return palettes[((day % palettes.length) + palettes.length) % palettes.length];
}

export function resolvePalette(preference, date = new Date()) {
  return palettes.find(palette => palette.id === preference) || dailyPalette(date);
}

export function millisecondsToMidnight(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime() - date.getTime();
}

export function readPreference() {
  try { return validPreference(window.localStorage.getItem(THEME_STORAGE_KEY)); }
  catch { return 'daily'; }
}

export function applyPalette(palette) {
  const root = document.documentElement;
  const tokens = { paper: palette.background, surface: palette.surface, raised: palette.raised, ink: palette.ink, muted: palette.muted, accent: palette.accent, secondary: palette.secondary };
  Object.entries(tokens).forEach(([name, value]) => root.style.setProperty(`--${name}`, value));
  root.dataset.palette = palette.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.background);
}
