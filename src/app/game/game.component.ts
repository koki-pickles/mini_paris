import { AfterViewInit, Component, ElementRef, OnDestroy, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import * as Phaser from 'phaser';
import { AvatarService } from '../avatar/avatar.service';
import { dateStatus } from '../dating/date';
import { InterestsService } from '../dating/interests.service';
import { MatchAnnouncementComponent } from '../dating/match-announcement.component';
import { MatchService } from '../dating/match.service';
import { MapService } from '../map/map.service';
import { MultiplayerService } from '../multiplayer/multiplayer.service';
import { PlayerService } from '../player/player.service';
import { theme } from '../theme/palette';
import { GameSession } from './game-session';
import { PHASER_GAME_FACTORY, VIEWPORT } from './game.config';
import { PLAYER_START, RueClerScene } from './rue-cler.scene';

@Component({
  selector: 'app-game',
  imports: [MatchAnnouncementComponent],
  template: `
    <div #gameContainer class="game-container"></div>
    @if (multiplayer.connected()) {
      <p class="status">
        Mode {{ multiplayer.mode() }} · {{ multiplayer.remotePlayers().length + 1 }} joueur(s) sur la carte
      </p>
      @switch (dateStatus()) {
        @case ('waiting') {
          <p class="date" role="status">En attente de ton match</p>
        }
        @case ('started') {
          <p class="date started" role="status">Le rendez-vous commence</p>
        }
      }
      @if (matchService.match(); as match) {
        <p class="match" role="status">Ton match : {{ match.pseudo }}</p>
        @if (match.id !== announcedMatchId()) {
          <div class="overlay">
            <app-match-announcement
              [pseudo]="match.pseudo"
              [sharedInterests]="matchService.sharedInterests()"
              (closed)="announcedMatchId.set(match.id)"
            />
          </div>
        }
      } @else {
        <p class="match" role="status">En attente d'un autre joueur</p>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
    }
    .game-container {
      width: 100%;
      aspect-ratio: 16 / 9;
      max-height: 100vh;
    }
    .status,
    .date,
    .match {
      position: absolute;
      top: 0.5rem;
      left: 0.5rem;
      margin: 0;
      padding: 0.25rem 0.6rem;
      background: var(--color-name-tag);
      color: var(--color-name-tag-text);
      font-size: 0.8rem;
      letter-spacing: 0.05em;
    }
    .overlay {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      background: color-mix(in srgb, var(--color-border) 35%, transparent);
    }
    .date {
      left: 50%;
      transform: translateX(-50%);
      font-size: 1rem;
    }
    .date.started {
      background: var(--color-accent);
      color: var(--color-accent-text);
      font-size: 1.2rem;
    }
    .match {
      top: auto;
      bottom: 0.5rem;
      left: 50%;
      transform: translateX(-50%);
      font-size: 0.95rem;
    }
  `,
})
export class GameComponent implements AfterViewInit, OnDestroy {
  private readonly gameContainer = viewChild.required<ElementRef<HTMLDivElement>>('gameContainer');
  private readonly createGame = inject(PHASER_GAME_FACTORY);
  private readonly mapService = inject(MapService);
  private readonly playerService = inject(PlayerService);
  private readonly router = inject(Router);
  private readonly avatarService = inject(AvatarService);
  private readonly interestsService = inject(InterestsService);
  protected readonly multiplayer = inject(MultiplayerService);
  protected readonly matchService = inject(MatchService);
  /** The match whose announcement was already closed. */
  protected readonly announcedMatchId = signal<string | null>(null);
  private game?: Phaser.Game;

  /** Where the date stands for me: nothing, waiting for my match at the door, or started. */
  protected readonly dateStatus = computed(() => {
    const me = this.multiplayer.me();
    if (!me) return 'none';
    return dateStatus(me, this.multiplayer.remotePlayers());
  });

  constructor() {
    // Tell the others who my match is, so the date only starts when it's mutual.
    effect(() => this.multiplayer.sendPosition({ matchId: this.matchService.match()?.id ?? null }));
  }
  private destroyed = false;

  async ngAfterViewInit(): Promise<void> {
    const pseudo = this.playerService.getPseudo();
    if (!pseudo) {
      await this.router.navigate(['/']);
      return;
    }
    if (!this.interestsService.hasChosen()) {
      await this.router.navigate(['/interets']);
      return;
    }
    const map = await this.mapService.load();
    if (this.destroyed) return;

    await this.multiplayer.join({
      id: crypto.randomUUID(),
      pseudo,
      outfit: this.avatarService.outfit(),
      interests: this.interestsService.interests(),
      x: PLAYER_START.x,
      y: PLAYER_START.y,
      direction: 'down',
      moving: false,
      atDoor: false,
      matchId: null,
      joinedAt: Date.now(),
    });
    if (this.destroyed) return;

    const session: GameSession = {
      pseudo,
      outfit: this.avatarService.outfit(),
      sendPosition: (position) => this.multiplayer.sendPosition(position),
      remotePlayers: () => this.multiplayer.remotePlayers(),
      matchId: () => this.matchService.match()?.id ?? null,
    };
    this.game = this.createGame({
      type: Phaser.AUTO,
      width: VIEWPORT.width,
      height: VIEWPORT.height,
      parent: this.gameContainer().nativeElement,
      backgroundColor: theme.background,
      physics: { default: 'arcade', arcade: { debug: false } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [new RueClerScene(map, session)],
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.multiplayer.leave();
    this.game?.destroy(true);
    this.game = undefined;
  }
}
