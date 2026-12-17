import { Injectable, signal } from '@angular/core';
import { INTERESTS, INTERESTS_TO_PICK } from './interests';

export const INTERESTS_STORAGE_KEY = 'mini-paris.interets';

/** The player's 3 interests, kept in localStorage. */
@Injectable({ providedIn: 'root' })
export class InterestsService {
  private readonly current = signal<string[]>(this.read());
  readonly interests = this.current.asReadonly();

  setInterests(interests: string[]): void {
    if (!isValidChoice(interests)) return;
    this.current.set([...interests]);
    localStorage.setItem(INTERESTS_STORAGE_KEY, JSON.stringify(interests));
  }

  hasChosen(): boolean {
    return isValidChoice(this.current());
  }

  private read(): string[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(INTERESTS_STORAGE_KEY) ?? '[]');
      return Array.isArray(saved) && isValidChoice(saved) ? saved : [];
    } catch {
      return [];
    }
  }
}

export function isValidChoice(interests: readonly unknown[]): interests is string[] {
  return (
    interests.length === INTERESTS_TO_PICK &&
    new Set(interests).size === INTERESTS_TO_PICK &&
    interests.every((i) => (INTERESTS as readonly unknown[]).includes(i))
  );
}
