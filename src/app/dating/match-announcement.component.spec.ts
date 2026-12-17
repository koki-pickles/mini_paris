import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchAnnouncementComponent } from './match-announcement.component';

describe('MatchAnnouncementComponent', () => {
  let fixture: ComponentFixture<MatchAnnouncementComponent>;
  let el: HTMLElement;

  function render(pseudo: string, sharedInterests: string[]): void {
    fixture = TestBed.createComponent(MatchAnnouncementComponent);
    fixture.componentRef.setInput('pseudo', pseudo);
    fixture.componentRef.setInput('sharedInterests', sharedInterests);
    fixture.detectChanges();
    el = fixture.nativeElement;
  }

  it('should show the pseudo of the match', () => {
    render('Cyrine', ['Cuisine', 'Mode']);
    expect(el.querySelector('.pseudo')!.textContent).toBe('Cyrine');
  });

  it('should list the interests in common', () => {
    render('Cyrine', ['Cuisine', 'Mode']);
    expect([...el.querySelectorAll('li')].map((li) => li.textContent!.trim())).toEqual(['Cuisine', 'Mode']);
  });

  it('should still read well with no interest in common', () => {
    render('Kenza', []);
    expect(el.querySelectorAll('li').length).toBe(0);
    expect(el.textContent).toContain("pas encore d'intérêt en commun");
  });

  it('should invite both players to the restaurant', () => {
    render('Cyrine', ['Cuisine']);
    expect(el.querySelector('.invite')!.textContent).toContain('restaurant');
  });

  it('should tell when it is closed', () => {
    render('Cyrine', ['Cuisine']);
    let closed = false;
    fixture.componentInstance.closed.subscribe(() => (closed = true));
    el.querySelector('button')!.click();
    expect(closed).toBe(true);
  });
});
