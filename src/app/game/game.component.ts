import { AfterViewInit, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import * as Phaser from 'phaser';
import { MapService } from '../map/map.service';
import { theme } from '../theme/palette';
import { PHASER_GAME_FACTORY, VIEWPORT } from './game.config';
import { RueClerScene } from './rue-cler.scene';

@Component({
  selector: 'app-game',
  template: '<div #gameContainer class="game-container"></div>',
  styles: `
    :host {
      display: block;
    }
    .game-container {
      width: 100%;
      aspect-ratio: 16 / 9;
      max-height: 100vh;
    }
  `,
})
export class GameComponent implements AfterViewInit, OnDestroy {
  private readonly gameContainer = viewChild.required<ElementRef<HTMLDivElement>>('gameContainer');
  private readonly createGame = inject(PHASER_GAME_FACTORY);
  private readonly mapService = inject(MapService);
  private game?: Phaser.Game;
  private destroyed = false;

  async ngAfterViewInit(): Promise<void> {
    const map = await this.mapService.load();
    if (this.destroyed) return;
    this.game = this.createGame({
      type: Phaser.AUTO,
      width: VIEWPORT.width,
      height: VIEWPORT.height,
      parent: this.gameContainer().nativeElement,
      backgroundColor: theme.background,
      physics: { default: 'arcade', arcade: { debug: false } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [new RueClerScene(map)],
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.game?.destroy(true);
    this.game = undefined;
  }
}
