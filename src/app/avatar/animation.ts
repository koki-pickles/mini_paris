import { Velocity } from '../player/movement';

export type Direction = 'down' | 'left' | 'right' | 'up';

/** Rows of the sprite sheet, in order (see tools/generate_avatars.py). */
export const DIRECTIONS: readonly Direction[] = ['down', 'left', 'right', 'up'];

/**
 * Direction the avatar faces for a velocity. On a diagonal the horizontal
 * direction wins; when stopped the avatar keeps facing the same way.
 */
export function facingDirection(velocity: Velocity, previous: Direction): Direction {
  const { x, y } = velocity;
  if (x === 0 && y === 0) return previous;
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? 'left' : 'right';
  return y < 0 ? 'up' : 'down';
}

/** Name of the animation to play, e.g. "mariniere-walk-left" or "mariniere-idle-down". */
export function animationKey(outfit: string, direction: Direction, moving: boolean): string {
  return `${outfit}-${moving ? 'walk' : 'idle'}-${direction}`;
}
