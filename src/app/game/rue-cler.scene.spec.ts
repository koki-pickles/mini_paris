import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import * as Phaser from 'phaser';
import rueCler from '../../../public/maps/rue-cler.json';
import { TiledMap } from '../map/map.model';
import { MapService } from '../map/map.service';
import { BACKGROUND_TEXTURE, RueClerScene } from './rue-cler.scene';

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
    const image = scene.children.list.find((o) => o instanceof Phaser.GameObjects.Image) as Phaser.GameObjects.Image;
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

  it('should create the restaurant door zone', () => {
    const door = map().doors.find((d) => d.name === 'porte-restaurant')!;
    const body = scene.restaurantDoor!.body as Phaser.Physics.Arcade.StaticBody;
    expect([body.x, body.y, body.width, body.height]).toEqual([door.x, door.y, door.width, door.height]);
  });
});
