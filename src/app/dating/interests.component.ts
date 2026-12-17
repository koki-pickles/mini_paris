import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { INTERESTS, INTERESTS_TO_PICK } from './interests';
import { InterestsService } from './interests.service';

@Component({
  selector: 'app-interests',
  template: `
    <main class="interests">
      <h1>Tes centres d'intérêt</h1>
      <p class="hint">Choisis exactement {{ toPick }} intérêts ({{ selected().length }}/{{ toPick }}).</p>
      <ul>
        @for (interest of all; track interest) {
          <li>
            <label [class.selected]="isSelected(interest)">
              <input
                type="checkbox"
                [checked]="isSelected(interest)"
                [disabled]="!isSelected(interest) && full()"
                (change)="toggle(interest)"
              />
              {{ interest }}
            </label>
          </li>
        }
      </ul>
      <button type="button" [disabled]="!complete()" (click)="validate()">Valider</button>
    </main>
  `,
  styles: `
    .interests {
      max-width: 420px;
      margin: 3rem auto;
      padding: 0 1rem;
    }
    .hint {
      color: var(--color-text-muted);
    }
    ul {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
      padding: 0;
      list-style: none;
    }
    label {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding: 0.5rem;
      cursor: pointer;
      border: 2px solid var(--color-surface);
    }
    label.selected {
      border-color: var(--color-border);
    }
    label:has(input:disabled) {
      cursor: not-allowed;
      color: var(--color-text-muted);
    }
    button {
      width: 100%;
      margin-top: 1rem;
      padding: 0.6rem;
      font: inherit;
      cursor: pointer;
      background: var(--color-accent);
      color: var(--color-accent-text);
      border: none;
    }
    button:disabled {
      cursor: not-allowed;
      background: var(--color-surface);
      color: var(--color-text-muted);
    }
  `,
})
export class InterestsComponent {
  private readonly interestsService = inject(InterestsService);
  private readonly router = inject(Router);

  protected readonly all = INTERESTS;
  protected readonly toPick = INTERESTS_TO_PICK;
  readonly selected = signal<string[]>([...this.interestsService.interests()]);
  readonly full = computed(() => this.selected().length >= INTERESTS_TO_PICK);
  readonly complete = computed(() => this.selected().length === INTERESTS_TO_PICK);

  isSelected(interest: string): boolean {
    return this.selected().includes(interest);
  }

  toggle(interest: string): void {
    if (this.isSelected(interest)) {
      this.selected.update((s) => s.filter((i) => i !== interest));
    } else if (!this.full()) {
      this.selected.update((s) => [...s, interest]);
    }
  }

  validate(): void {
    if (!this.complete()) return;
    this.interestsService.setInterests(this.selected());
    this.router.navigate(['/jeu']);
  }
}
