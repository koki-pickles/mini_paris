/**
 * Single source of truth for every colour in the app (Angular styles and Phaser).
 * Swap these values to restyle the whole game. Shades are derived from them.
 */
export const palette = {
  creme: '#F3E9D2',
  bleuMarine: '#1F3A5F',
  rouge: '#C8423B',
  bleuVert: '#3E8E8A',
  jaune: '#E9B949',
  vert: '#5B8C4A',
} as const;

export type PaletteColor = keyof typeof palette;

function toRgb(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(rgb: number[]): string {
  return '#' + rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Darkens a colour: amount 0 keeps it, 1 makes it fully dark. */
export function darken(hex: string, amount: number): string {
  return toHex(toRgb(hex).map((c) => c * (1 - amount)));
}

/** Lightens a colour: amount 0 keeps it, 1 makes it fully light. */
export function lighten(hex: string, amount: number): string {
  return toHex(toRgb(hex).map((c) => c + (255 - c) * amount));
}

/** Converts '#RRGGBB' to the 0xRRGGBB number Phaser expects. */
export function toPhaserColor(hex: string): number {
  return parseInt(hex.slice(1), 16);
}

/** Semantic colours used by the UI and the map, all derived from the palette. */
export const theme = {
  background: palette.creme,
  surface: darken(palette.creme, 0.1),
  border: palette.bleuMarine,
  text: palette.bleuMarine,
  textMuted: lighten(palette.bleuMarine, 0.35),
  accent: palette.rouge,
  accentText: palette.creme,
  error: darken(palette.rouge, 0.15),

  sky: palette.creme,
  eiffel: lighten(palette.bleuMarine, 0.3),
  roof: palette.bleuMarine,
  roofEdge: darken(palette.bleuMarine, 0.3),
  facade: darken(palette.creme, 0.06),
  facadeAlt: palette.creme,
  window: darken(palette.bleuVert, 0.3),
  windowFrame: palette.creme,
  balcony: palette.bleuMarine,
  shopfront: darken(palette.bleuMarine, 0.1),
  shopSign: palette.jaune,
  awning: palette.rouge,
  awningStripe: palette.creme,
  doorway: darken(palette.rouge, 0.4),
  sidewalk: darken(palette.creme, 0.08),
  street: darken(palette.creme, 0.16),
  cobble: darken(palette.creme, 0.24),
  crossStreet: darken(palette.creme, 0.2),
  streetLabel: palette.bleuMarine,
  quay: darken(palette.jaune, 0.25),
  seine: palette.bleuVert,
  seineWave: lighten(palette.bleuVert, 0.5),
  tree: palette.vert,

  player: palette.rouge,
  playerOutline: darken(palette.rouge, 0.35),
  remotePlayer: palette.bleuVert,
  remotePlayerOutline: darken(palette.bleuVert, 0.35),
  nameTag: palette.bleuMarine,
  nameTagText: palette.creme,
  heart: palette.rouge,
} as const;

export type ThemeColor = keyof typeof theme;

/** CSS custom property names, e.g. bleuMarine -> --color-bleu-marine. */
export function cssVariableName(name: string): string {
  return '--color-' + name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
}

/** Exposes the palette and theme as CSS variables on the given element (the document root by default). */
export function applyPaletteCssVariables(target: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries({ ...palette, ...theme })) {
    target.style.setProperty(cssVariableName(name), value);
  }
}
