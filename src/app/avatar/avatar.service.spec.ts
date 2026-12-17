import { TestBed } from '@angular/core/testing';
import { AvatarService, OUTFIT_STORAGE_KEY } from './avatar.service';
import { OutfitId } from './outfits';

describe('AvatarService', () => {
  const create = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(AvatarService);
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('should use the marinière by default', () => {
    expect(create().outfit()).toBe('mariniere');
  });

  it('should change the outfit and save it', () => {
    const service = create();
    service.setOutfit('impermeable');
    expect(service.outfit()).toBe('impermeable');
    expect(localStorage.getItem(OUTFIT_STORAGE_KEY)).toBe('impermeable');
  });

  it('should read the outfit saved during a previous visit', () => {
    localStorage.setItem(OUTFIT_STORAGE_KEY, 'impermeable');
    expect(create().outfit()).toBe('impermeable');
  });

  it('should fall back to the default for an unknown saved outfit', () => {
    localStorage.setItem(OUTFIT_STORAGE_KEY, 'pyjama');
    expect(create().outfit()).toBe('mariniere');
  });

  it('should ignore an unknown outfit', () => {
    const service = create();
    service.setOutfit('pyjama' as OutfitId);
    expect(service.outfit()).toBe('mariniere');
    expect(localStorage.getItem(OUTFIT_STORAGE_KEY)).toBeNull();
  });
});
