import * as Phaser from 'phaser';
import { DIRECTIONS, animationKey } from './animation';

/** Outfit used until the player picks one. */
export const DEFAULT_OUTFIT = 'mariniere';

/** Size of one frame of the sprite sheets, in pixels. */
export const AVATAR_FRAME = 32;
/** Columns of a sheet: the still pose, then 4 walking frames. */
const SHEET_COLUMNS = 5;
/** Characters are drawn 1.5 times bigger so they stand out on the flat background. */
export const AVATAR_SCALE = 1.5;
export const WALK_FRAME_RATE = 8;

/** Feet only, in frame pixels: x, y, width, height. */
export const AVATAR_FEET = { x: 10, y: 26, width: 12, height: 5 } as const;

export const avatarTextureKey = (outfit: string) => `avatar-${outfit}`;
export const avatarSheetUrl = (outfit: string) => `assets/sprites/avatar-${outfit}.png`;

export function loadAvatarSheet(scene: Phaser.Scene, outfit: string): void {
  scene.load.spritesheet(avatarTextureKey(outfit), avatarSheetUrl(outfit), {
    frameWidth: AVATAR_FRAME,
    frameHeight: AVATAR_FRAME,
  });
}

/**
 * Keeps the pixel art sharp when scaled (no blur, the background stays smooth)
 * and creates the still and walking animations for the 4 directions.
 */
export function createAvatarAnimations(scene: Phaser.Scene, outfit: string): void {
  const texture = avatarTextureKey(outfit);
  scene.textures.get(texture).setFilter(Phaser.Textures.FilterMode.NEAREST);
  DIRECTIONS.forEach((direction, row) => {
    const first = row * SHEET_COLUMNS;
    const idle = animationKey(outfit, direction, false);
    if (!scene.anims.exists(idle)) {
      scene.anims.create({ key: idle, frames: [{ key: texture, frame: first }] });
    }
    const walk = animationKey(outfit, direction, true);
    if (!scene.anims.exists(walk)) {
      scene.anims.create({
        key: walk,
        frames: scene.anims.generateFrameNumbers(texture, { start: first + 1, end: first + 4 }),
        frameRate: WALK_FRAME_RATE,
        repeat: -1,
      });
    }
  });
}
