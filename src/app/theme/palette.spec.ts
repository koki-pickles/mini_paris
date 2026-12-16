import { applyPaletteCssVariables, cssVariableName, darken, lighten, palette, theme, toPhaserColor } from './palette';

describe('palette', () => {
  it('should define the four base colours', () => {
    expect(palette).toEqual({ linen: '#F5EFE6', stone: '#D8CFC4', zinc: '#8C9DA8', rose: '#C97B84' });
  });

  it('should only contain valid hex colours in the theme', () => {
    for (const value of Object.values(theme)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('should darken and lighten colours', () => {
    expect(darken('#808080', 0.5)).toBe('#404040');
    expect(lighten('#808080', 0.5)).toBe('#C0C0C0');
    expect(darken(palette.rose, 0)).toBe(palette.rose);
  });

  it('should convert a hex colour to a Phaser colour number', () => {
    expect(toPhaserColor(palette.rose)).toBe(0xc97b84);
  });

  it('should expose the palette and theme as CSS variables', () => {
    const el = document.createElement('div');
    applyPaletteCssVariables(el);
    expect(el.style.getPropertyValue('--color-linen')).toBe(palette.linen);
    expect(el.style.getPropertyValue('--color-rose')).toBe(palette.rose);
    expect(el.style.getPropertyValue('--color-text-muted')).toBe(theme.textMuted);
    expect(cssVariableName('accentText')).toBe('--color-accent-text');
  });
});
