/** Outfits players can choose. Each one has a sprite sheet in public/assets/sprites. */
export const OUTFITS = [
  { id: 'mariniere', label: 'Marinière et béret' },
  { id: 'impermeable', label: 'Imperméable jaune' },
] as const;

export type OutfitId = (typeof OUTFITS)[number]['id'];

export const DEFAULT_OUTFIT: OutfitId = 'mariniere';

export function isOutfit(value: unknown): value is OutfitId {
  return OUTFITS.some((o) => o.id === value);
}
