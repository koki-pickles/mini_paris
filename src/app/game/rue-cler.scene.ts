import * as Phaser from 'phaser';
import { GameMap, MapZone } from '../map/map.model';
import { RESTAURANT_DOOR } from '../map/map.service';
import { Direction, animationKey, facingDirection } from '../avatar/animation';
import {
  AVATAR_FEET,
  AVATAR_FRAME,
  AVATAR_SCALE,
  avatarTextureKey,
  createAvatarAnimations,
  loadAvatarSheet,
} from '../avatar/avatar-sprites';
import { DEFAULT_OUTFIT, OUTFITS } from '../avatar/outfits';
import { nameTagPosition, toRemoteAvatar } from '../avatar/remote-avatar';
import { PlayerState } from '../multiplayer/protocol';
import { DirectionKeys, computeVelocity } from '../player/movement';
import { theme, toPhaserColor } from '../theme/palette';
import { GameSession } from './game-session';

export const BACKGROUND_TEXTURE = 'rue-cler-fond';
export const HEART_TEXTURE = 'coeur';
export const RESTAURANT_ICON_TEXTURE = 'icone-restaurant';
/** Height of an avatar on screen, used to place the name above the head. */
export const AVATAR_HEIGHT = AVATAR_FRAME * AVATAR_SCALE;
/** Where the player appears: on Rue Cler, in front of the restaurant. */
export const PLAYER_START = { x: 934, y: 480 } as const;
/** Drawn above the background and the zones. */
export const PLAYER_DEPTH = 10;
/** Share of the remaining distance a remote player covers each frame, to smooth out the 10 updates per second. */
export const REMOTE_SMOOTHING = 0.3;
/** Name tags stay readable above every avatar. */
export const NAME_TAG_DEPTH = PLAYER_DEPTH + 5;

/** A remote player on screen. */
export interface RemoteSprite {
  avatar: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  /** Red heart next to the name tag, shown only on my match. */
  heart: Phaser.GameObjects.Image;
}

const FONT = 'Georgia, "Times New Roman", serif';
const c = (name: keyof typeof theme) => toPhaserColor(theme[name]);

/**
 * Rue Cler (Paris 7e) as a flat travel-poster background, with invisible
 * collision zones and the restaurant door zone. Everything is drawn from the
 * map data and the palette, then baked into a single background texture.
 */
export class RueClerScene extends Phaser.Scene {
  /** Invisible static bodies the player will collide with (buildings, walls, Seine). */
  readonly obstacles: Phaser.GameObjects.Zone[] = [];
  /** Icon that shows where the date takes place. */
  restaurantIcon?: Phaser.GameObjects.Image;
  /** Invisible zone in front of the restaurant door. */
  restaurantDoor?: Phaser.GameObjects.Zone;

  /** The local player, moved with the arrow keys or ZQSD. */
  player!: Phaser.Physics.Arcade.Sprite;
  /** The local player's pseudo, above their head. */
  playerTag!: Phaser.GameObjects.Text;
  /** The local player's outfit. */
  readonly outfit: string;
  /** Direction the local player faces. */
  facing: Direction = 'down';

  /** Other players, by id. */
  readonly remoteSprites = new Map<string, RemoteSprite>();

  private graphics!: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.Text[] = [];
  private keys!: Record<'up' | 'down' | 'left' | 'right' | 'z' | 'q' | 's' | 'd', Phaser.Input.Keyboard.Key>;

  constructor(
    private readonly map: GameMap,
    private readonly session?: GameSession,
  ) {
    super('RueClerScene');
    this.outfit = session?.outfit ?? DEFAULT_OUTFIT;
  }

  preload(): void {
    OUTFITS.forEach((o) => loadAvatarSheet(this, o.id));
  }

  create(): void {
    this.drawBackground();
    this.createZones();
    this.drawMarkerTextures();
    this.addRestaurantIcon();
    this.createPlayer();
    this.physics.world.setBounds(0, 0, this.map.width, this.map.height);
    this.cameras.main.setBounds(0, 0, this.map.width, this.map.height);
    this.cameras.main.startFollow(this.player, true);
  }

  override update(): void {
    const velocity = computeVelocity(this.heldDirections());
    this.player.setVelocity(velocity.x, velocity.y);
    const moving = velocity.x !== 0 || velocity.y !== 0;
    this.placeNameTag(this.playerTag, this.player);
    this.facing = facingDirection(velocity, this.facing);
    this.player.anims.play(animationKey(this.outfit, this.facing, moving), true);
    if (!this.session) return;
    this.session.sendPosition({
      x: Math.round(this.player.x),
      y: Math.round(this.player.y),
      direction: this.facing,
      moving,
      atDoor: this.isAtRestaurantDoor(),
    });
    this.syncRemotePlayers(this.session.remotePlayers(), this.session.matchId());
  }

  /** Adds, moves and removes remote players to match the latest list. */
  syncRemotePlayers(players: readonly PlayerState[], matchId: string | null = null): void {
    const avatars = players.map(toRemoteAvatar);
    const ids = new Set(avatars.map((p) => p.id));
    for (const [id, sprite] of this.remoteSprites) {
      if (ids.has(id)) continue;
      sprite.avatar.destroy();
      sprite.label.destroy();
      sprite.heart.destroy();
      this.remoteSprites.delete(id);
    }
    for (const p of avatars) {
      let sprite = this.remoteSprites.get(p.id);
      if (!sprite) {
        sprite = {
          avatar: this.add.sprite(p.x, p.y, avatarTextureKey(p.outfit)),
          label: this.nameTag(p.pseudo),
          heart: this.add.image(0, 0, HEART_TEXTURE).setOrigin(0, 1).setDepth(NAME_TAG_DEPTH),
        };
        sprite.avatar.setOrigin(0.5, 1).setScale(AVATAR_SCALE).setDepth(PLAYER_DEPTH);
        this.remoteSprites.set(p.id, sprite);
      }
      const { avatar, label, heart } = sprite;
      avatar.setPosition(
        Phaser.Math.Linear(avatar.x, p.x, REMOTE_SMOOTHING),
        Phaser.Math.Linear(avatar.y, p.y, REMOTE_SMOOTHING),
      );
      avatar.anims.play(animationKey(p.outfit, p.direction, p.moving), true);
      label.setText(p.pseudo);
      this.placeNameTag(label, avatar);
      heart.setVisible(p.id === matchId).setPosition(label.x + label.width / 2 + 3, label.y);
    }
  }

  /** Pseudo in a navy tag, drawn above every avatar and the background. */
  private nameTag(pseudo: string): Phaser.GameObjects.Text {
    return this.add
      .text(0, 0, pseudo, {
        fontFamily: FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: theme.nameTagText,
        backgroundColor: theme.nameTag,
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(NAME_TAG_DEPTH);
  }

  private placeNameTag(tag: Phaser.GameObjects.Text, avatar: Phaser.GameObjects.Sprite): void {
    const { x, y } = nameTagPosition(avatar.x, avatar.y, AVATAR_HEIGHT);
    tag.setPosition(Math.round(x), Math.round(y));
  }

  /** Whether the local player's feet are in the restaurant door zone. */
  isAtRestaurantDoor(): boolean {
    const door = this.restaurantDoor?.body as Phaser.Physics.Arcade.StaticBody | undefined;
    const feet = this.player.body as Phaser.Physics.Arcade.Body;
    if (!door) return false;
    return Phaser.Geom.Intersects.RectangleToRectangle(
      new Phaser.Geom.Rectangle(feet.x, feet.y, feet.width, feet.height),
      new Phaser.Geom.Rectangle(door.x, door.y, door.width, door.height),
    );
  }

  /** Arrow keys or ZQSD (AZERTY keyboards). */
  heldDirections(): DirectionKeys {
    const k = this.keys;
    return {
      up: k.up.isDown || k.z.isDown,
      down: k.down.isDown || k.s.isDown,
      left: k.left.isDown || k.q.isDown,
      right: k.right.isDown || k.d.isDown,
    };
  }

  private createPlayer(): void {
    OUTFITS.forEach((o) => createAvatarAnimations(this, o.id));
    this.player = this.physics.add.sprite(PLAYER_START.x, PLAYER_START.y, avatarTextureKey(this.outfit));
    this.player.setOrigin(0.5, 1).setScale(AVATAR_SCALE).setDepth(PLAYER_DEPTH).setCollideWorldBounds(true);
    (this.player.body as Phaser.Physics.Arcade.Body)
      .setSize(AVATAR_FEET.width, AVATAR_FEET.height, false)
      .setOffset(AVATAR_FEET.x, AVATAR_FEET.y)
      .updateFromGameObject();
    this.player.anims.play(animationKey(this.outfit, this.facing, false));
    this.physics.add.collider(this.player, this.obstacles);
    this.playerTag = this.nameTag(this.session?.pseudo ?? '');
    this.placeNameTag(this.playerTag, this.player);

    this.keys = this.input.keyboard!.addKeys({
      up: 'UP',
      down: 'DOWN',
      left: 'LEFT',
      right: 'RIGHT',
      z: 'Z',
      q: 'Q',
      s: 'S',
      d: 'D',
    }) as typeof this.keys;
  }

  /** Heart for my match and the restaurant icon, drawn from the palette. */
  private drawMarkerTextures(): void {
    if (!this.textures.exists(HEART_TEXTURE)) {
      const g = this.make.graphics({}, false);
      g.fillStyle(c('heart'));
      g.fillCircle(5, 5, 5).fillCircle(13, 5, 5);
      g.fillTriangle(0.5, 7, 17.5, 7, 9, 17);
      g.generateTexture(HEART_TEXTURE, 18, 18);
      g.destroy();
    }
    if (!this.textures.exists(RESTAURANT_ICON_TEXTURE)) {
      const g = this.make.graphics({}, false);
      g.fillStyle(c('nameTag')).fillCircle(16, 16, 16);
      g.fillStyle(c('heart')).fillCircle(16, 16, 13);
      g.fillStyle(c('nameTagText'));
      // Fork
      g.fillRect(10, 8, 2, 7).fillRect(13, 8, 2, 7).fillRect(10, 14, 5, 2).fillRect(11.5, 15, 2, 10);
      // Knife
      g.fillRect(19, 8, 3, 9).fillRect(19.5, 16, 2, 9);
      g.generateTexture(RESTAURANT_ICON_TEXTURE, 32, 32);
      g.destroy();
    }
  }

  /** Icon above the restaurant door, gently bobbing so the meeting place is easy to find. */
  private addRestaurantIcon(): void {
    const door = this.map.doors.find((d) => d.name === RESTAURANT_DOOR);
    if (!door) return;
    this.restaurantIcon = this.add
      .image(door.x + door.width / 2, door.y - 84, RESTAURANT_ICON_TEXTURE)
      .setDepth(PLAYER_DEPTH - 1);
    this.tweens.add({ targets: this.restaurantIcon, y: '-=4', duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private drawBackground(): void {
    this.graphics = this.make.graphics({}, false);
    this.labels = [];

    this.drawSky();
    this.drawEiffelTower();
    this.map.streets.forEach((s) => this.drawStreet(s));
    this.drawSeine();
    this.drawTrees();
    this.map.collisions.filter((z) => z.kind === 'building').forEach((b) => this.drawBuilding(b));
    this.drawRestaurantDoor();
    this.drawTitle();

    const texture = this.textures.addDynamicTexture(BACKGROUND_TEXTURE, this.map.width, this.map.height);
    texture?.draw([this.graphics, ...this.labels]).render();
    this.graphics.destroy();
    this.labels.forEach((l) => l.destroy());
    this.add.image(0, 0, BACKGROUND_TEXTURE).setOrigin(0);
  }

  private createZones(): void {
    for (const z of this.map.collisions) {
      this.obstacles.push(this.staticZone(z));
    }
    const door = this.map.doors.find((d) => d.name === RESTAURANT_DOOR);
    if (door) this.restaurantDoor = this.staticZone(door);
  }

  private staticZone(z: MapZone): Phaser.GameObjects.Zone {
    const zone = this.add.zone(z.x + z.width / 2, z.y + z.height / 2, z.width, z.height).setName(z.name);
    this.physics.add.existing(zone, true);
    return zone;
  }

  // --- drawing -------------------------------------------------------------

  private label(text: string, x: number, y: number, size: number, color: keyof typeof theme, angle = 0) {
    const t = this.make.text(
      { x, y, text, style: { fontFamily: FONT, fontSize: `${size}px`, color: theme[color], fontStyle: 'bold' } },
      false,
    );
    t.setOrigin(0.5).setAngle(angle);
    this.labels.push(t);
  }

  private drawSky(): void {
    this.graphics.fillStyle(c('sky')).fillRect(0, 0, this.map.width, this.map.height);
  }

  /** Silhouette behind the west-side facades, at the end of Rue du Champ-de-Mars. */
  private drawEiffelTower(): void {
    const g = this.graphics;
    const street = this.map.streets.find((s) => s.name === 'Rue du Champ-de-Mars');
    if (!street) return;
    const cx = street.x + street.width / 2;
    const base = 150;
    const top = 8;
    g.fillStyle(c('eiffel'));
    g.fillRect(cx - 2, top, 4, 14);
    g.fillPoints(
      [
        { x: cx - 5, y: top + 14 },
        { x: cx + 5, y: top + 14 },
        { x: cx + 14, y: 78 },
        { x: cx + 26, y: 108 },
        { x: cx + 52, y: base },
        { x: cx - 52, y: base },
        { x: cx - 26, y: 108 },
        { x: cx - 14, y: 78 },
      ].map((p) => new Phaser.Math.Vector2(p.x, p.y)),
      true,
    );
    g.fillRect(cx - 20, 76, 40, 5);
    g.fillRect(cx - 34, 104, 68, 6);
    g.fillStyle(c('sky')).fillEllipse(cx, base, 52, 46);
  }

  private drawStreet(s: MapZone): void {
    const g = this.graphics;
    if (s.name.startsWith('Quai')) {
      g.fillStyle(c('quay')).fillRect(s.x, s.y, s.width, s.height);
      return;
    }
    if (s.name === 'Rue Cler') {
      g.fillStyle(c('sidewalk')).fillRect(s.x, s.y, s.width, s.height);
      const roadTop = s.y + 40;
      const roadHeight = s.height - 80;
      g.fillStyle(c('street')).fillRect(s.x, roadTop, s.width, roadHeight);
      g.fillStyle(c('cobble'));
      for (let y = roadTop + 6; y < roadTop + roadHeight - 6; y += 16) {
        const offset = ((y - roadTop) / 16) % 2 ? 12 : 0;
        for (let x = s.x + offset; x < s.x + s.width; x += 24) g.fillRect(x, y, 16, 8);
      }
      this.label('RUE CLER', s.x + s.width * 0.27, s.y + s.height / 2, 28, 'streetLabel');
      return;
    }
    g.fillStyle(c('crossStreet')).fillRect(s.x, s.y, s.width, s.height);
    const size = s.width < 40 ? 9 : 12;
    this.label(s.name.toUpperCase(), s.x + s.width / 2, s.y + s.height / 2 + (s.y < 400 ? -40 : 30), size, 'streetLabel', -90);
  }

  private drawSeine(): void {
    const g = this.graphics;
    const seine = this.map.collisions.find((z) => z.kind === 'seine');
    if (!seine) return;
    g.fillStyle(c('seine')).fillRect(seine.x, seine.y, seine.width, seine.height);
    // Waves run along the river, which flows top to bottom here.
    g.fillStyle(c('seineWave'));
    for (let col = 0; col * 22 + 14 < seine.width; col++) {
      const x = seine.x + 14 + col * 22;
      for (let y = seine.y + (col % 2) * 40; y < seine.y + seine.height; y += 80) g.fillRect(x, y, 3, 36);
    }
    this.label('LA SEINE', seine.x + seine.width / 2, seine.y + seine.height / 2, 22, 'seineWave', -90);
  }

  /** Plane trees along Avenue de La Motte-Picquet. */
  private drawTrees(): void {
    const avenue = this.map.streets.find((s) => s.name === 'Avenue de La Motte-Picquet');
    if (!avenue) return;
    this.graphics.fillStyle(c('tree'));
    for (let y = avenue.y + 30; y < avenue.y + avenue.height - 20; y += 70) {
      this.graphics.fillCircle(avenue.x + avenue.width - 18, y, 14);
    }
  }

  private drawBuilding(b: MapZone): void {
    const shops = this.map.shopfronts
      .filter((s) => s.properties['side'] === b.properties['side'] && s.x >= b.x && s.x + s.width <= b.x + b.width)
      .sort((a, z) => a.x - z.x);
    // Split the block into lots: one per shop, plus plain facades in the gaps.
    const lots: { x: number; width: number; shop?: MapZone }[] = [];
    let cursor = b.x;
    for (const shop of shops) {
      if (shop.x > cursor) lots.push({ x: cursor, width: shop.x - cursor });
      lots.push({ x: shop.x, width: shop.width, shop });
      cursor = shop.x + shop.width;
    }
    if (cursor < b.x + b.width) lots.push({ x: cursor, width: b.x + b.width - cursor });

    lots.forEach((lot, i) =>
      b.properties['side'] === 'top' ? this.drawFacade(b, lot, i) : this.drawRooftop(b, lot, i),
    );
  }

  /** North-side building seen from the street: mansard roof, three floors, shop. */
  private drawFacade(b: MapZone, lot: { x: number; width: number; shop?: MapZone }, index: number): void {
    const g = this.graphics;
    const { x, width: w, shop } = lot;
    const roofTop = b.y + 10;
    const facadeTop = b.y + 40;
    const shopTop = b.y + b.height - 70;
    const bottom = b.y + b.height;

    g.fillStyle(c('roofEdge')).fillRect(x + w * 0.2, b.y, 10, 14).fillRect(x + w * 0.7, b.y + 2, 8, 12);
    g.fillStyle(c('roof')).fillPoints(
      [
        new Phaser.Math.Vector2(x + 6, roofTop),
        new Phaser.Math.Vector2(x + w - 6, roofTop),
        new Phaser.Math.Vector2(x + w, facadeTop),
        new Phaser.Math.Vector2(x, facadeTop),
      ],
      true,
    );
    g.fillStyle(c(index % 2 ? 'facadeAlt' : 'facade')).fillRect(x, facadeTop, w, shopTop - facadeTop);
    g.fillStyle(c('roofEdge')).fillRect(x, facadeTop, w, 3);
    g.lineStyle(1, c('roofEdge')).lineBetween(x, facadeTop, x, bottom);

    // Narrow filler lots between shops get no windows.
    const columns = Math.floor((w - 8) / 24);
    const gap = (w - columns * 12) / (columns + 1);
    for (let col = 0; col < columns; col++) {
      const wx = x + gap + col * (12 + gap);
      g.fillStyle(c('window')).fillRect(wx + 1, roofTop + 8, 10, 14); // dormer
      for (const wy of [facadeTop + 14, facadeTop + 70, facadeTop + 126]) {
        g.fillStyle(c('windowFrame')).fillRect(wx - 2, wy - 2, 16, 38);
        g.fillStyle(c('window')).fillRect(wx, wy, 12, 34);
      }
    }
    g.fillStyle(c('balcony')).fillRect(x + 2, facadeTop + 104, w - 4, 4).fillRect(x + 2, facadeTop + 160, w - 4, 3);

    g.fillStyle(c('shopfront')).fillRect(x, shopTop, w, bottom - shopTop);
    if (!shop) return;
    g.fillStyle(c('window')).fillRect(x + 6, shopTop + 38, w - 12, bottom - shopTop - 38);
    this.drawAwning(x, shopTop + 18, w, 16, shop.properties['kind'] === 'restaurant');
    this.label(shop.properties['label'] ?? shop.name, x + w / 2, shopTop + 9, 11, 'shopSign');
  }

  /** South-side building seen from above: zinc roof, awning along the street edge. */
  private drawRooftop(b: MapZone, lot: { x: number; width: number; shop?: MapZone }, index: number): void {
    const g = this.graphics;
    const { x, width: w, shop } = lot;
    g.fillStyle(c(index % 2 ? 'roof' : 'roofEdge')).fillRect(x, b.y, w, b.height);
    g.fillStyle(c('balcony'));
    for (let ry = b.y + 56; ry < b.y + b.height; ry += 26) g.fillRect(x + 4, ry, w - 8, 2);
    g.fillStyle(c('quay')).fillRect(x + w * 0.3, b.y + b.height - 40, 10, 10).fillRect(x + w * 0.65, b.y + 70, 8, 8);
    g.fillStyle(c('shopfront')).fillRect(x, b.y, w, 40);
    if (!shop) return;
    this.drawAwning(x + 2, b.y, w - 4, 14, false);
    g.fillStyle(c('facadeAlt')).fillRect(x + 4, b.y + 20, w - 8, 16);
    this.label(shop.properties['label'] ?? shop.name, x + w / 2, b.y + 28, 10, 'shopfront');
  }

  private drawAwning(x: number, y: number, w: number, h: number, striped: boolean): void {
    const g = this.graphics;
    if (striped) {
      const stripe = 10;
      for (let sx = 0; sx < w; sx += stripe) {
        g.fillStyle(c((sx / stripe) % 2 ? 'awningStripe' : 'awning')).fillRect(x + sx, y, Math.min(stripe, w - sx), h);
      }
    } else {
      g.fillStyle(c('awning')).fillRect(x, y, w, h);
    }
    // Scalloped edge.
    g.fillStyle(c('awning'));
    for (let sx = x; sx + 10 <= x + w; sx += 10) g.fillTriangle(sx, y + h, sx + 10, y + h, sx + 5, y + h + 5);
  }

  private drawRestaurantDoor(): void {
    const door = this.map.doors.find((d) => d.name === RESTAURANT_DOOR);
    if (!door) return;
    const facadeBottom = door.y + 8;
    this.graphics.fillStyle(c('doorway')).fillRect(door.x + 8, facadeBottom - 30, door.width - 16, 30);
    this.graphics.fillStyle(c('awningStripe')).fillRect(door.x + door.width / 2 - 1, facadeBottom - 30, 2, 30);
  }

  private drawTitle(): void {
    this.label('RUE CLER · PARIS VIIe', 230, 40, 26, 'roof');
    this.label('© OpenStreetMap contributors', 220, this.map.height - 22, 10, 'windowFrame');
  }
}
