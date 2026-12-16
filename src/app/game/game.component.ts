import { AfterViewInit, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import * as Phaser from 'phaser';
import { EmptyScene } from './empty.scene';
import { PHASER_GAME_FACTORY } from './game.config';

@Component({
  selector: 'app-game',
  template: '<div #gameContainer class="game-container"></div>',
  styles: ':host { display: block; }',
})
export class GameComponent implements AfterViewInit, OnDestroy {
  private readonly gameContainer = viewChild.required<ElementRef<HTMLDivElement>>('gameContainer');
  private readonly createGame = inject(PHASER_GAME_FACTORY);
  private game?: Phaser.Game;

  ngAfterViewInit(): void {
    this.game = this.createGame({
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: this.gameContainer().nativeElement,
      scene: [EmptyScene],
    });
  }

  ngOnDestroy(): void {
    this.game?.destroy(true);
    this.game = undefined;
  }
}
