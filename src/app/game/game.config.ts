import { InjectionToken } from '@angular/core';
import * as Phaser from 'phaser';

/** Size of the game view. The camera follows the player across the larger map. */
export const VIEWPORT = { width: 960, height: 540 } as const;

export type PhaserGameFactory = (config: Phaser.Types.Core.GameConfig) => Phaser.Game;

/** Creates the Phaser game. Overridable so unit tests don't boot a real renderer. */
export const PHASER_GAME_FACTORY = new InjectionToken<PhaserGameFactory>('PHASER_GAME_FACTORY', {
  providedIn: 'root',
  factory: () => (config) => new Phaser.Game(config),
});
