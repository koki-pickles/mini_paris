/** Which direction keys are held down (arrows or ZQSD). */
export interface DirectionKeys {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export interface Velocity {
  x: number;
  y: number;
}

/** Player walking speed, in pixels per second. */
export const PLAYER_SPEED = 160;

/**
 * Velocity for the keys held down. Opposite keys cancel each other out and
 * diagonals are normalized so the player never walks faster than `speed`.
 */
export function computeVelocity(keys: DirectionKeys, speed: number = PLAYER_SPEED): Velocity {
  const dx = Number(keys.right) - Number(keys.left);
  const dy = Number(keys.down) - Number(keys.up);
  if (dx === 0 && dy === 0) return { x: 0, y: 0 };
  const length = Math.hypot(dx, dy);
  // `+ 0` turns -0 into 0 so a still axis is always exactly 0.
  return { x: (dx / length) * speed + 0, y: (dy / length) * speed + 0 };
}
