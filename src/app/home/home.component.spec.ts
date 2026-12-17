import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PSEUDO_STORAGE_KEY, PlayerService } from '../player/player.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;
  let el: HTMLElement;

  function setup(): void {
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  function type(value: string): void {
    const input = el.querySelector<HTMLInputElement>('#pseudo')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  const button = () => el.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const error = () => el.querySelector('.error')?.textContent?.trim() ?? null;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  describe('pseudo validation', () => {
    beforeEach(setup);

    it('should reject an empty pseudo', () => {
      type('');
      expect(component.pseudo.hasError('required')).toBe(true);
      expect(button().disabled).toBe(true);
      expect(error()).toBe('Le pseudo est obligatoire.');
    });

    it('should reject a pseudo that is too short', () => {
      type('ab');
      expect(component.pseudo.hasError('minlength')).toBe(true);
      expect(button().disabled).toBe(true);
      expect(error()).toBe('Le pseudo doit contenir au moins 3 caractères.');
    });

    it('should reject a pseudo that is too long', () => {
      type('a'.repeat(16));
      expect(component.pseudo.hasError('maxlength')).toBe(true);
      expect(button().disabled).toBe(true);
      expect(error()).toBe('Le pseudo doit contenir au plus 15 caractères.');
    });

    for (const value of ['jean pierre', 'zoe!', 'lea_75', 'max@paris', 'Léa', 'Chloë']) {
      it(`should reject forbidden characters in "${value}"`, () => {
        type(value);
        expect(component.pseudo.hasError('pattern')).toBe(true);
        expect(button().disabled).toBe(true);
        expect(error()).toBe('Seuls les lettres, les chiffres et le tiret (-) sont autorisés.');
      });
    }

    for (const value of ['Zoe', 'Amelie-75', 'LEA', 'a'.repeat(15), '123']) {
      it(`should accept the valid pseudo "${value}"`, () => {
        type(value);
        expect(component.pseudo.valid).toBe(true);
        expect(button().disabled).toBe(false);
        expect(error()).toBeNull();
      });
    }

    it('should disable Jouer and hide the error before the user types', () => {
      expect(button().disabled).toBe(true);
      expect(error()).toBeNull();
    });
  });

  it('should prefill the pseudo saved during a previous visit', () => {
    localStorage.setItem(PSEUDO_STORAGE_KEY, 'Zoe');
    setup();
    expect(el.querySelector<HTMLInputElement>('#pseudo')!.value).toBe('Zoe');
    expect(button().disabled).toBe(false);
  });

  it('should save the pseudo and go to the interests screen when Jouer is clicked', () => {
    setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    type('Amelie-75');

    button().click();

    expect(TestBed.inject(PlayerService).getPseudo()).toBe('Amelie-75');
    expect(navigate).toHaveBeenCalledWith(['/interets']);
  });

  it('should not save or navigate when the pseudo is invalid', () => {
    setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    type('ab');

    component.play();

    expect(localStorage.getItem(PSEUDO_STORAGE_KEY)).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  describe('outfit', () => {
    const radios = () => [...el.querySelectorAll<HTMLInputElement>('input[name="outfit"]')];

    it('should offer the 2 outfits with a preview, the marinière selected by default', () => {
      setup();
      expect(radios().map((r) => r.value)).toEqual(['mariniere', 'impermeable']);
      expect(radios()[0].checked).toBe(true);
      const previews = [...el.querySelectorAll<HTMLElement>('.preview')];
      expect(previews[1].style.backgroundImage).toContain('assets/sprites/avatar-impermeable.png');
    });

    it('should save the chosen outfit', () => {
      setup();
      radios()[1].click();
      fixture.detectChanges();
      expect(localStorage.getItem('mini-paris.tenue')).toBe('impermeable');
      expect(radios()[1].checked).toBe(true);
    });
  });
});
