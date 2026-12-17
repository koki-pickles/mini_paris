import { Component, input, output } from '@angular/core';

/** Window announcing the match: who, why, and where to meet. */
@Component({
  selector: 'app-match-announcement',
  template: `
    <section class="announcement" role="dialog" aria-labelledby="match-title" aria-modal="false">
      <p class="heart" aria-hidden="true">♥</p>
      <h2 id="match-title">C'est un match avec <span class="pseudo">{{ pseudo() }}</span> !</h2>
      @if (sharedInterests().length) {
        <p>Vous aimez tous les deux :</p>
        <ul>
          @for (interest of sharedInterests(); track interest) {
            <li>{{ interest }}</li>
          }
        </ul>
      } @else {
        <p>Vous n'avez pas encore d'intérêt en commun : c'est l'occasion de découvrir.</p>
      }
      <p class="invite">Retrouvez-vous au restaurant de la rue Cler pour votre rendez-vous.</p>
      <button type="button" (click)="closed.emit()">On y va !</button>
    </section>
  `,
  styles: `
    .announcement {
      width: min(340px, 90vw);
      padding: 1.25rem;
      text-align: center;
      background: var(--color-background);
      color: var(--color-text);
      border: 3px solid var(--color-border);
    }
    .heart {
      margin: 0;
      font-size: 2rem;
      color: var(--color-accent);
    }
    h2 {
      margin: 0.25rem 0 0.75rem;
      font-size: 1.2rem;
    }
    ul {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.4rem;
      padding: 0;
      list-style: none;
    }
    li {
      padding: 0.2rem 0.6rem;
      background: var(--color-name-tag);
      color: var(--color-name-tag-text);
      letter-spacing: 0.05em;
    }
    .invite {
      font-weight: bold;
    }
    button {
      padding: 0.5rem 1.25rem;
      font: inherit;
      cursor: pointer;
      background: var(--color-accent);
      color: var(--color-accent-text);
      border: none;
    }
  `,
})
export class MatchAnnouncementComponent {
  readonly pseudo = input.required<string>();
  readonly sharedInterests = input.required<readonly string[]>();
  readonly closed = output<void>();
}
