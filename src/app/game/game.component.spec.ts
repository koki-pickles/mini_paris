import { TestBed } from '@angular/core/testing';
import * as Phaser from 'phaser';
import { EmptyScene } from './empty.scene';
import { GameComponent } from './game.component';
import { PHASER_GAME_FACTORY } from './game.config';

describe('GameComponent', () => {
  let fakeGame: { destroy: ReturnType<typeof vi.fn> };
  let gameFactory: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    fakeGame = { destroy: vi.fn() };
    gameFactory = vi.fn(() => fakeGame as unknown as Phaser.Game);

    await TestBed.configureTestingModule({
      imports: [GameComponent],
      providers: [{ provide: PHASER_GAME_FACTORY, useValue: gameFactory }],
    }).compileComponents();
  });

  it('should create without error and start a Phaser game with the empty scene', () => {
    const fixture = TestBed.createComponent(GameComponent);
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(fixture.componentInstance).toBeTruthy();

    const container = fixture.nativeElement.querySelector('.game-container');
    expect(gameFactory).toHaveBeenCalledTimes(1);
    expect(gameFactory).toHaveBeenCalledWith(
      expect.objectContaining({ parent: container, scene: [EmptyScene] }),
    );
  });

  it('should destroy the Phaser game in ngOnDestroy', () => {
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();

    fixture.destroy();

    expect(fakeGame.destroy).toHaveBeenCalledTimes(1);
    expect(fakeGame.destroy).toHaveBeenCalledWith(true);
  });
});
