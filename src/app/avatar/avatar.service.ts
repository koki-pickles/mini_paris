import { Injectable, signal } from '@angular/core';
import { DEFAULT_OUTFIT, OutfitId, isOutfit } from './outfits';

export const OUTFIT_STORAGE_KEY = 'mini-paris.tenue';

/** The player's chosen outfit, kept in localStorage. */
@Injectable({ providedIn: 'root' })
export class AvatarService {
  private readonly current = signal<OutfitId>(this.read());
  readonly outfit = this.current.asReadonly();

  setOutfit(outfit: OutfitId): void {
    if (!isOutfit(outfit)) return;
    this.current.set(outfit);
    localStorage.setItem(OUTFIT_STORAGE_KEY, outfit);
  }

  private read(): OutfitId {
    const saved = localStorage.getItem(OUTFIT_STORAGE_KEY);
    return isOutfit(saved) ? saved : DEFAULT_OUTFIT;
  }
}
