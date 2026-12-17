import { TestBed } from '@angular/core/testing';
import * as Phaser from 'phaser';
import { provideRouter, Router } from '@angular/router';
import { AvatarService } from '../avatar/avatar.service';
import { InterestsService } from '../dating/interests.service';
import { GameMap } from '../map/map.model';
import { FakeTransport } from '../multiplayer/fake-transport';
import { MultiplayerService } from '../multiplayer/multiplayer.service';
import { PlayerState } from '../multiplayer/protocol';
import { REALTIME_TRANSPORT } from '../multiplayer/transport.token';
import { PlayerService } from '../player/player.service';
import { MapService } from '../map/map.service';
import { GameComponent } from './game.component';
import { PHASER_GAME_FACTORY, VIEWPORT } from './game.config';
import { RueClerScene } from './rue-cler.scene';

/** Lets the component's async start-up (map, then multiplayer) finish. */
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((resolve) => setTimeout(resolve));
};

const map: GameMap = { width: 1600, height: 900, properties: {}, streets: [], collisions: [], doors: [], shopfronts: [] };

describe('GameComponent', () => {
  let fakeGame: { destroy: ReturnType<typeof vi.fn> };
  let gameFactory: ReturnType<typeof vi.fn>;
  let resolveMap: (m: GameMap) => void;
  let transport: FakeTransport;

  beforeEach(async () => {
    fakeGame = { destroy: vi.fn() };
    gameFactory = vi.fn(() => fakeGame as unknown as Phaser.Game);
    transport = new FakeTransport();
    const mapService = { load: () => new Promise<GameMap>((resolve) => (resolveMap = resolve)) };

    await TestBed.configureTestingModule({
      imports: [GameComponent],
      providers: [
        { provide: PHASER_GAME_FACTORY, useValue: gameFactory },
        { provide: MapService, useValue: mapService },
        { provide: REALTIME_TRANSPORT, useValue: async () => transport },
        provideRouter([]),
      ],
    }).compileComponents();
    TestBed.inject(PlayerService).setPseudo('koki');
    TestBed.inject(InterestsService).setInterests(['Cuisine', 'Voyage', 'Mode']);
  });

  afterEach(() => localStorage.clear());

  it('should create without error and start the Rue Cler scene once the map is loaded', async () => {
    const fixture = TestBed.createComponent(GameComponent);
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(fixture.componentInstance).toBeTruthy();
    expect(gameFactory).not.toHaveBeenCalled();

    resolveMap(map);
    await settle();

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
    await settle();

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

  it('should join the map with the pseudo and leave it when destroyed', async () => {
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    resolveMap(map);
    await settle();

    const hello = transport.sent[0];
    expect(hello.type === 'state' && hello.player.pseudo).toBe('koki');
    expect(hello.type === 'state' && hello.player.interests).toEqual(['Cuisine', 'Voyage', 'Mode']);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.status').textContent).toContain('1 joueur(s)');

    fixture.destroy();
    expect(transport.sent.at(-1)?.type).toBe('bye');
    expect(transport.closed).toBe(true);
  });

  it('should go back to the home screen without a pseudo', async () => {
    localStorage.clear();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    await settle();
    expect(navigate).toHaveBeenCalledWith(['/']);
    expect(gameFactory).not.toHaveBeenCalled();
  });

  it('should dress the player in the chosen outfit', async () => {
    localStorage.setItem('mini-paris.tenue', 'impermeable');
    TestBed.inject(AvatarService).setOutfit('impermeable');
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    resolveMap(map);
    await settle();
    const scene = (gameFactory.mock.calls[0][0] as Phaser.Types.Core.GameConfig).scene as RueClerScene[];
    expect(scene[0].outfit).toBe('impermeable');
  });

  it('should ask for the interests first when they are not chosen', async () => {
    vi.spyOn(TestBed.inject(InterestsService), 'hasChosen').mockReturnValue(false);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    await settle();
    expect(navigate).toHaveBeenCalledWith(['/interets']);
    expect(gameFactory).not.toHaveBeenCalled();
  });

  it('should say it is waiting while alone, then show the match', async () => {
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    resolveMap(map);
    await settle();
    fixture.detectChanges();
    const match = () => fixture.nativeElement.querySelector('.match').textContent.trim();
    expect(match()).toBe("En attente d'un autre joueur");

    transport.deliver({
      type: 'state',
      player: {
        id: 'c',
        pseudo: 'Cyrine',
        outfit: 'impermeable',
        interests: ['Cuisine', 'Sport', 'Art'],
        x: 0,
        y: 0,
        direction: 'down',
        moving: false,
        atDoor: false,
        matchId: null,
        joinedAt: 2,
      },
    });
    fixture.detectChanges();
    expect(match()).toBe('Ton match : Cyrine');

    const announcement = () => fixture.nativeElement.querySelector('app-match-announcement');
    expect(announcement().textContent).toContain('Cyrine');
    expect(announcement().textContent).toContain('Cuisine');
    announcement().querySelector('button').click();
    fixture.detectChanges();
    expect(announcement()).toBeNull();
    fixture.destroy();
  });

  it('should wait for the match at the door, then start the date when both are there', async () => {
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    resolveMap(map);
    await settle();
    const multiplayer = TestBed.inject(MultiplayerService);
    const cyrine: PlayerState = {
      id: 'c',
      pseudo: 'Cyrine',
      outfit: 'impermeable',
      interests: ['Cuisine', 'Sport', 'Art'],
      x: 0,
      y: 0,
      direction: 'down',
      moving: false,
      atDoor: false,
      matchId: multiplayer.me()!.id,
      joinedAt: 2,
    };
    const date = () => fixture.nativeElement.querySelector('.date')?.textContent.trim() ?? null;

    transport.deliver({ type: 'state', player: cyrine });
    fixture.detectChanges();
    expect(multiplayer.me()!.matchId).toBe('c');
    expect(date()).toBeNull();

    multiplayer.sendPosition({ atDoor: true });
    fixture.detectChanges();
    expect(date()).toBe('En attente de ton match');

    transport.deliver({ type: 'state', player: { ...cyrine, atDoor: true } });
    fixture.detectChanges();
    expect(date()).toBe('Le rendez-vous commence');
    fixture.destroy();
  });
});
