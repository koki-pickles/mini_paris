import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import * as Phaser from 'phaser';
import rueCler from '../../../public/maps/rue-cler.json';
import { TiledMap } from '../map/map.model';
import { PlayerState } from '../multiplayer/protocol';
import { MapService } from '../map/map.service';
import {
  BACKGROUND_TEXTURE,
  PLAYER_DEPTH,
  AVATAR_HEIGHT,
  PLAYER_START,
  RueClerScene,
} from './rue-cler.scene';

/** Resolves once Phaser has run create(). */
class TestRueClerScene extends RueClerScene {
  onCreated: () => void = () => {};
  override create(): void {
    super.create();
    this.onCreated();
  }
}

describe('RueClerScene', () => {
  let game: Phaser.Game;
  let scene: TestRueClerScene;
  let parent: HTMLDivElement;
  const map = () => TestBed.inject(MapService).parse(rueCler as TiledMap);

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    parent = document.createElement('div');
    document.body.appendChild(parent);
    scene = new TestRueClerScene(map());
    await new Promise<void>((resolve) => {
      scene.onCreated = resolve;
      game = new Phaser.Game({
        type: Phaser.CANVAS,
        parent,
        width: 1600,
        height: 900,
        physics: { default: 'arcade' },
        scene: [scene],
        banner: false,
        audio: { noAudio: true },
      });
    });
  });

  afterEach(() => {
    game.destroy(true);
    parent.remove();
  });

  it('should bake the poster into a background texture', () => {
    expect(scene.textures.exists(BACKGROUND_TEXTURE)).toBe(true);
    const image = scene.children.list.find(
      (o) => o instanceof Phaser.GameObjects.Image,
    ) as Phaser.GameObjects.Image;
    expect(image.texture.key).toBe(BACKGROUND_TEXTURE);
  });

  it('should create one invisible static body per collision zone', () => {
    const m = map();
    expect(scene.obstacles.length).toBe(m.collisions.length);
    scene.obstacles.forEach((zone, i) => {
      const z = m.collisions[i];
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      expect(body).toBeInstanceOf(Phaser.Physics.Arcade.StaticBody);
      expect([body.x, body.y, body.width, body.height]).toEqual([z.x, z.y, z.width, z.height]);
      expect(zone.name).toBe(z.name);
    });
  });

  it('should mark the restaurant with an icon above its door', () => {
    const door = map().doors.find((d) => d.name === 'porte-restaurant')!;
    expect(scene.restaurantIcon!.texture.key).toBe('icone-restaurant');
    expect(Math.abs(scene.restaurantIcon!.x - (door.x + door.width / 2))).toBeLessThan(1);
    expect(scene.restaurantIcon!.y).toBeLessThan(door.y);
  });

  it('should create the restaurant door zone', () => {
    const door = map().doors.find((d) => d.name === 'porte-restaurant')!;
    const body = scene.restaurantDoor!.body as Phaser.Physics.Arcade.StaticBody;
    expect([body.x, body.y, body.width, body.height]).toEqual([
      door.x,
      door.y,
      door.width,
      door.height,
    ]);
  });

  describe('player', () => {
    const body = () => scene.player.body as Phaser.Physics.Arcade.Body;
    const hold = (...keys: string[]) => {
      for (const k of keys) scene.input.keyboard!.addKey(k).isDown = true;
    };
    /** Runs the scene update and physics for the given number of 60 fps frames. */
    const run = (frames: number) => {
      for (let i = 0; i < frames; i++) {
        scene.update();
        scene.physics.world.update(0, 1000 / 60);
        scene.physics.world.postUpdate();
      }
    };

    beforeEach(() => {
      // Drive the scene by hand so the browser's own game loop doesn't interfere.
      game.loop.sleep();
      scene.physics.world.fixedStep = false;
    });

    it('should start on Rue Cler in front of the restaurant, drawn above the background', () => {
      expect([scene.player.x, scene.player.y]).toEqual([PLAYER_START.x, PLAYER_START.y]);
      expect(scene.player.texture.key).toBe('avatar-mariniere');
      expect(scene.player.displayHeight).toBe(AVATAR_HEIGHT);
      expect(scene.player.depth).toBe(PLAYER_DEPTH);
    });

    it('should collide with its feet only', () => {
      expect(body().height).toBeLessThan(AVATAR_HEIGHT / 4);
      expect(Math.abs(body().bottom - PLAYER_START.y)).toBeLessThanOrEqual(2);
    });

    it('should move with the arrow keys and with ZQSD', () => {
      hold('RIGHT');
      run(1);
      expect(body().velocity.x).toBeGreaterThan(0);
      scene.input.keyboard!.addKey('RIGHT').isDown = false;
      hold('Q');
      run(1);
      expect(body().velocity.x).toBeLessThan(0);
    });

    it('should play the walking animation of its direction, then the still pose', () => {
      hold('LEFT');
      run(3);
      expect(scene.player.anims.currentAnim?.key).toBe('mariniere-walk-left');
      expect(scene.player.anims.isPlaying).toBe(true);
      scene.input.keyboard!.addKey('LEFT').isDown = false;
      run(1);
      expect(scene.player.anims.currentAnim?.key).toBe('mariniere-idle-left');
    });

    it('should keep the pixel art sharp while the background stays smooth', () => {
      expect(scene.textures.get('avatar-mariniere').source[0].scaleMode).toBe(Phaser.Textures.FilterMode.NEAREST);
      expect(scene.textures.get(BACKGROUND_TEXTURE).source[0].scaleMode).toBe(Phaser.Textures.FilterMode.LINEAR);
    });

    it('should stop when the keys are released', () => {
      hold('DOWN');
      run(5);
      scene.input.keyboard!.addKey('DOWN').isDown = false;
      run(1);
      const { x, y } = scene.player;
      run(5);
      expect(body().velocity.x).toBe(0);
      expect(body().velocity.y).toBe(0);
      expect([scene.player.x, scene.player.y]).toEqual([x, y]);
    });

    it('should be blocked by the facades', () => {
      const facadeBottom = Math.max(
        ...scene.obstacles
          .filter((o) => o.name.startsWith('facades-ouest'))
          .map((o) => (o.body as Phaser.Physics.Arcade.StaticBody).bottom),
      );
      hold('UP');
      run(120);
      expect(body().top).toBeGreaterThanOrEqual(facadeBottom - 1);
      expect(scene.player.y).toBeLessThan(PLAYER_START.y);
    });

    it('should be blocked by the Seine', () => {
      const seine = scene.obstacles.find((o) => o.name === 'seine')!
        .body as Phaser.Physics.Arcade.StaticBody;
      scene.player.setPosition(1400, PLAYER_START.y);
      hold('RIGHT');
      run(120);
      expect(body().right).toBeLessThanOrEqual(seine.left + 1);
    });

    it('should know when its feet are in the restaurant door zone', () => {
      expect(scene.isAtRestaurantDoor()).toBe(false);
      const door = scene.restaurantDoor!.body as Phaser.Physics.Arcade.StaticBody;
      scene.player.setPosition(door.center.x, door.bottom + 2);
      body().updateFromGameObject();
      expect(scene.isAtRestaurantDoor()).toBe(true);
    });

    it('should be followed by the camera, which stays inside the map', () => {
      const camera = scene.cameras.main;
      const m = map();
      expect((camera as unknown as { _follow: unknown })._follow).toBe(scene.player);
      expect([camera.getBounds().width, camera.getBounds().height]).toEqual([m.width, m.height]);
    });
  });

  describe('remote players', () => {
    const cyrine: PlayerState = { id: 'c', pseudo: 'Cyrine', outfit: 'impermeable', interests: ['Cuisine', 'Sport', 'Musique'], x: 600, y: 500, joinedAt: 0, direction: 'down', moving: false, atDoor: false, matchId: null };

    it('should show a remote player with their pseudo', () => {
      scene.syncRemotePlayers([cyrine]);
      const sprite = scene.remoteSprites.get('c')!;
      expect(sprite.label.text).toBe('Cyrine');
      expect(sprite.label.y).toBeLessThanOrEqual(sprite.avatar.y - AVATAR_HEIGHT);
    });

    it('should glide a remote player towards their new position', () => {
      scene.syncRemotePlayers([cyrine]);
      scene.syncRemotePlayers([{ ...cyrine, x: 700 }]);
      const { avatar } = scene.remoteSprites.get('c')!;
      expect(avatar.x).toBeGreaterThan(600);
      expect(avatar.x).toBeLessThan(700);
      for (let i = 0; i < 60; i++) scene.syncRemotePlayers([{ ...cyrine, x: 700 }]);
      expect(avatar.x).toBeCloseTo(700);
    });

    it('should draw each remote player in their own outfit', () => {
      scene.syncRemotePlayers([cyrine, { ...cyrine, id: 'k', pseudo: 'Kenza', outfit: 'pyjama' }]);
      expect(scene.remoteSprites.get('c')!.avatar.texture.key).toBe('avatar-impermeable');
      expect(scene.remoteSprites.get('k')!.avatar.texture.key).toBe('avatar-mariniere');
    });

    it('should show the local pseudo in a tag that follows the player', () => {
      expect(scene.playerTag.depth).toBeGreaterThan(scene.player.depth);
      scene.player.setPosition(700, 500);
      scene.update();
      expect(scene.playerTag.x).toBe(700);
      expect(scene.playerTag.y).toBeLessThan(500 - AVATAR_HEIGHT);
    });

    it('should show the red heart only next to my match', () => {
      const kenza: PlayerState = { ...cyrine, id: 'k', pseudo: 'Kenza' };
      scene.syncRemotePlayers([cyrine, kenza], 'c');
      expect(scene.remoteSprites.get('c')!.heart.visible).toBe(true);
      expect(scene.remoteSprites.get('k')!.heart.visible).toBe(false);
      const { heart, label } = scene.remoteSprites.get('c')!;
      expect(heart.x).toBeGreaterThan(label.x);

      scene.syncRemotePlayers([cyrine, kenza], null);
      expect(scene.remoteSprites.get('c')!.heart.visible).toBe(false);
    });

    it('should remove a player who left', () => {
      scene.syncRemotePlayers([cyrine]);
      const { avatar, label } = scene.remoteSprites.get('c')!;
      scene.syncRemotePlayers([]);
      expect(scene.remoteSprites.size).toBe(0);
      expect(avatar.active).toBe(false);
      expect(label.active).toBe(false);
    });
  });
});
