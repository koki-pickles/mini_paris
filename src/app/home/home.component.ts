import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AvatarService } from '../avatar/avatar.service';
import { avatarSheetUrl } from '../avatar/avatar-sprites';
import { OUTFITS } from '../avatar/outfits';
import { PlayerService } from '../player/player.service';

export const PSEUDO_MIN_LENGTH = 3;
export const PSEUDO_MAX_LENGTH = 15;
/** Unaccented letters, digits and hyphen. */
export const PSEUDO_PATTERN = /^[A-Za-z0-9-]+$/;

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly playerService = inject(PlayerService);
  private readonly router = inject(Router);
  protected readonly avatarService = inject(AvatarService);
  protected readonly outfits = OUTFITS;
  protected readonly sheetUrl = avatarSheetUrl;

  readonly pseudo = new FormControl(this.playerService.getPseudo() ?? '', {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.minLength(PSEUDO_MIN_LENGTH),
      Validators.maxLength(PSEUDO_MAX_LENGTH),
      Validators.pattern(PSEUDO_PATTERN),
    ],
  });

  readonly form = new FormGroup({ pseudo: this.pseudo });

  errorMessage(): string | null {
    const errors = this.pseudo.errors;
    if (!errors) return null;
    if (errors['required']) return 'Le pseudo est obligatoire.';
    if (errors['pattern']) return 'Seuls les lettres, les chiffres et le tiret (-) sont autorisés.';
    if (errors['minlength']) return `Le pseudo doit contenir au moins ${PSEUDO_MIN_LENGTH} caractères.`;
    if (errors['maxlength']) return `Le pseudo doit contenir au plus ${PSEUDO_MAX_LENGTH} caractères.`;
    return null;
  }

  play(): void {
    if (this.pseudo.invalid) return;
    this.playerService.setPseudo(this.pseudo.value);
    this.router.navigate(['/interets']);
  }
}
