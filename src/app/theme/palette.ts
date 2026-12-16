/**
 * Single source of truth for every colour in the app (Angular styles and Phaser).
 * Swap these four values to restyle the whole game. Shades are derived from them.
 */
export const palette = {
  linen: '#F5EFE6',
  stone: '#D8CFC4',
  zinc: '#8C9DA8',
  rose: '#C97B84',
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
  background: palette.linen,
  surface: palette.stone,
  text: darken(palette.zinc, 0.65),
  textMuted: darken(palette.zinc, 0.35),
  accent: palette.rose,
  accentText: palette.linen,
  error: darken(palette.rose, 0.3),

  sky: palette.linen,
  eiffel: lighten(palette.zinc, 0.25),
  roof: darken(palette.zinc, 0.45),
  roofEdge: darken(palette.zinc, 0.6),
  facade: palette.stone,
  facadeAlt: lighten(palette.stone, 0.35),
  window: darken(palette.zinc, 0.2),
  windowFrame: palette.linen,
  balcony: darken(palette.zinc, 0.55),
  shopfront: darken(palette.zinc, 0.5),
  shopSign: palette.linen,
  awning: palette.rose,
  awningStripe: palette.linen,
  doorway: darken(palette.rose, 0.45),
  sidewalk: lighten(palette.stone, 0.2),
  street: palette.stone,
  cobble: darken(palette.stone, 0.08),
  crossStreet: darken(palette.stone, 0.12),
  streetLabel: darken(palette.zinc, 0.5),
  quay: darken(palette.stone, 0.2),
  seine: palette.zinc,
  seineWave: lighten(palette.zinc, 0.45),
  tree: darken(palette.zinc, 0.25),
} as const;

export type ThemeColor = keyof typeof theme;

/** CSS custom property names, e.g. --color-linen, --color-text. */
export function cssVariableName(name: string): string {
  return '--color-' + name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
}

/** Exposes the palette and theme as CSS variables on the given element (the document root by default). */
export function applyPaletteCssVariables(target: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries({ ...palette, ...theme })) {
    target.style.setProperty(cssVariableName(name), value);
  }
}
