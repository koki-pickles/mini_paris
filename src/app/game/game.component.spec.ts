import { TestBed } from '@angular/core/testing';
import * as Phaser from 'phaser';
import { GameMap } from '../map/map.model';
import { MapService } from '../map/map.service';
import { GameComponent } from './game.component';
import { PHASER_GAME_FACTORY, VIEWPORT } from './game.config';
import { RueClerScene } from './rue-cler.scene';

const map: GameMap = { width: 1600, height: 900, properties: {}, streets: [], collisions: [], doors: [], shopfronts: [] };

describe('GameComponent', () => {
  let fakeGame: { destroy: ReturnType<typeof vi.fn> };
  let gameFactory: ReturnType<typeof vi.fn>;
  let resolveMap: (m: GameMap) => void;

  beforeEach(async () => {
    fakeGame = { destroy: vi.fn() };
    gameFactory = vi.fn(() => fakeGame as unknown as Phaser.Game);
    const mapService = { load: () => new Promise<GameMap>((resolve) => (resolveMap = resolve)) };

    await TestBed.configureTestingModule({
      imports: [GameComponent],
      providers: [
        { provide: PHASER_GAME_FACTORY, useValue: gameFactory },
        { provide: MapService, useValue: mapService },
      ],
    }).compileComponents();
  });

  it('should create without error and start the Rue Cler scene once the map is loaded', async () => {
    const fixture = TestBed.createComponent(GameComponent);
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(fixture.componentInstance).toBeTruthy();
    expect(gameFactory).not.toHaveBeenCalled();

    resolveMap(map);
    await fixture.whenStable();

    const container = fixture.nativeElement.querySelector('.game-container');
    expect(gameFactory).toHaveBeenCalledTimes(1);
    const config = gameFactory.mock.calls[0][0] as Phaser.Types.Core.GameConfig;
    expect(config.parent).toBe(container);
    expect(config.width).toBe(VIEWPORT.width);
    expect(config.height).toBe(VIEWPORT.height);
    expect((config.scene as Phaser.Scene[])[0]).toBeInstanceOf(RueClerScene);
  });

  it('should destroy the Phaser game in ngOnDestroy', async () => {
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    resolveMap(map);
    await fixture.whenStable();

    fixture.destroy();

    expect(fakeGame.destroy).toHaveBeenCalledTimes(1);
    expect(fakeGame.destroy).toHaveBeenCalledWith(true);
  });

  it('should not start the game if destroyed before the map is loaded', async () => {
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    fixture.destroy();

    resolveMap(map);
    await Promise.resolve();

    expect(gameFactory).not.toHaveBeenCalled();
  });
});
