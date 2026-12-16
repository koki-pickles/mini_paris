import { applyPaletteCssVariables, cssVariableName, darken, lighten, palette, theme, toPhaserColor } from './palette';

describe('palette', () => {
  it('should define the base colours', () => {
    expect(palette).toEqual({
      creme: '#F3E9D2',
      bleuMarine: '#1F3A5F',
      rouge: '#C8423B',
      bleuVert: '#3E8E8A',
      jaune: '#E9B949',
      vert: '#5B8C4A',
    });
  });

  it('should only contain valid hex colours in the theme', () => {
    for (const value of Object.values(theme)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('should darken and lighten colours', () => {
    expect(darken('#808080', 0.5)).toBe('#404040');
    expect(lighten('#808080', 0.5)).toBe('#C0C0C0');
    expect(darken(palette.rouge, 0)).toBe(palette.rouge);
  });

  it('should convert a hex colour to a Phaser colour number', () => {
    expect(toPhaserColor(palette.rouge)).toBe(0xc8423b);
  });

  it('should expose the palette and theme as CSS variables', () => {
    const el = document.createElement('div');
    applyPaletteCssVariables(el);
    expect(el.style.getPropertyValue('--color-creme')).toBe(palette.creme);
    expect(el.style.getPropertyValue('--color-bleu-marine')).toBe(palette.bleuMarine);
    expect(el.style.getPropertyValue('--color-text-muted')).toBe(theme.textMuted);
    expect(cssVariableName('accentText')).toBe('--color-accent-text');
  });
});
