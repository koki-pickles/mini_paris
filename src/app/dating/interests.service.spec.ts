import { TestBed } from '@angular/core/testing';
import { INTERESTS_STORAGE_KEY, InterestsService } from './interests.service';

describe('InterestsService', () => {
  const create = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(InterestsService);
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('should start with no interests', () => {
    const service = create();
    expect(service.interests()).toEqual([]);
    expect(service.hasChosen()).toBe(false);
  });

  it('should save exactly 3 interests and read them back', () => {
    create().setInterests(['Cuisine', 'Voyage', 'Mode']);
    expect(create().interests()).toEqual(['Cuisine', 'Voyage', 'Mode']);
    expect(create().hasChosen()).toBe(true);
  });

  it('should refuse a choice that is not 3 known interests', () => {
    const service = create();
    service.setInterests(['Cuisine', 'Voyage']);
    service.setInterests(['Cuisine', 'Voyage', 'Pétanque']);
    service.setInterests(['Cuisine', 'Cuisine', 'Mode']);
    expect(service.interests()).toEqual([]);
    expect(localStorage.getItem(INTERESTS_STORAGE_KEY)).toBeNull();
  });

  it('should ignore a broken saved value', () => {
    localStorage.setItem(INTERESTS_STORAGE_KEY, '{oops');
    expect(create().interests()).toEqual([]);
  });
});
