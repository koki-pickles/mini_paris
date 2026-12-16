import { TestBed } from '@angular/core/testing';
import { PSEUDO_STORAGE_KEY, PlayerService } from './player.service';

describe('PlayerService', () => {
  let service: PlayerService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(PlayerService);
  });

  afterEach(() => localStorage.clear());

  it('should return null when no pseudo is stored', () => {
    expect(service.getPseudo()).toBeNull();
  });

  it('should write the pseudo to localStorage', () => {
    service.setPseudo('Amelie-75');
    expect(localStorage.getItem(PSEUDO_STORAGE_KEY)).toBe('Amelie-75');
  });

  it('should read the pseudo from localStorage', () => {
    localStorage.setItem(PSEUDO_STORAGE_KEY, 'Zoe');
    expect(service.getPseudo()).toBe('Zoe');
  });

  it('should overwrite a previously stored pseudo', () => {
    service.setPseudo('Zoe');
    service.setPseudo('Lea');
    expect(service.getPseudo()).toBe('Lea');
  });
});
