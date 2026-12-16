import { Injectable } from '@angular/core';

export const PSEUDO_STORAGE_KEY = 'mini-paris.pseudo';

@Injectable({ providedIn: 'root' })
export class PlayerService {
  getPseudo(): string | null {
    return localStorage.getItem(PSEUDO_STORAGE_KEY);
  }

  setPseudo(pseudo: string): void {
    localStorage.setItem(PSEUDO_STORAGE_KEY, pseudo);
  }
}
