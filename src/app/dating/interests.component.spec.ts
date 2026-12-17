import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { INTERESTS } from './interests';
import { InterestsComponent } from './interests.component';
import { INTERESTS_STORAGE_KEY } from './interests.service';

describe('InterestsComponent', () => {
  let fixture: ComponentFixture<InterestsComponent>;
  let el: HTMLElement;

  const boxes = () => [...el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  const button = () => el.querySelector<HTMLButtonElement>('button')!;
  const pick = (count: number) => {
    for (const box of boxes().slice(0, count)) box.click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [InterestsComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(InterestsComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('should offer at least 10 interests', () => {
    expect(INTERESTS.length).toBeGreaterThanOrEqual(10);
    expect(boxes().length).toBe(INTERESTS.length);
  });

  it('should disable Valider with 0 interests', () => {
    expect(fixture.componentInstance.selected()).toEqual([]);
    expect(button().disabled).toBe(true);
  });

  it('should disable Valider with 2 interests', () => {
    pick(2);
    expect(fixture.componentInstance.selected().length).toBe(2);
    expect(button().disabled).toBe(true);
    expect(boxes().every((b) => !b.disabled)).toBe(true);
  });

  it('should enable Valider with exactly 3 interests and disable the other choices', () => {
    pick(3);
    expect(button().disabled).toBe(false);
    expect(boxes().filter((b) => b.disabled).length).toBe(INTERESTS.length - 3);
  });

  it('should not allow a 4th interest', () => {
    pick(3);
    fixture.componentInstance.toggle(INTERESTS[5]);
    fixture.detectChanges();
    expect(fixture.componentInstance.selected().length).toBe(3);
    expect(button().disabled).toBe(false);
  });

  it('should free the other choices when an interest is unticked', () => {
    pick(3);
    boxes()[0].click();
    fixture.detectChanges();
    expect(boxes().every((b) => !b.disabled)).toBe(true);
    expect(button().disabled).toBe(true);
  });

  it('should save the 3 interests and go to the map', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    pick(3);
    button().click();
    expect(JSON.parse(localStorage.getItem(INTERESTS_STORAGE_KEY)!)).toEqual(INTERESTS.slice(0, 3));
    expect(navigate).toHaveBeenCalledWith(['/jeu']);
  });
});
