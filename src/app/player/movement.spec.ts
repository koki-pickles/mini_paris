import { DirectionKeys, PLAYER_SPEED, computeVelocity } from './movement';

const none: DirectionKeys = { up: false, down: false, left: false, right: false };
const keys = (held: Partial<DirectionKeys>): DirectionKeys => ({ ...none, ...held });

describe('computeVelocity', () => {
  it('should stop the player when no key is held', () => {
    expect(computeVelocity(none)).toEqual({ x: 0, y: 0 });
  });

  it.each([
    ['up', { up: true }, { x: 0, y: -PLAYER_SPEED }],
    ['down', { down: true }, { x: 0, y: PLAYER_SPEED }],
    ['left', { left: true }, { x: -PLAYER_SPEED, y: 0 }],
    ['right', { right: true }, { x: PLAYER_SPEED, y: 0 }],
  ])('should move %s at constant speed', (_, held, expected) => {
    expect(computeVelocity(keys(held))).toEqual(expected);
  });

  it('should keep the same speed on a diagonal', () => {
    const v = computeVelocity(keys({ up: true, right: true }));
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(PLAYER_SPEED);
    expect(v.x).toBeCloseTo(PLAYER_SPEED / Math.SQRT2);
    expect(v.y).toBeCloseTo(-PLAYER_SPEED / Math.SQRT2);
  });

  it('should keep the same speed on every diagonal', () => {
    for (const held of [
      { up: true, left: true },
      { up: true, right: true },
      { down: true, left: true },
      { down: true, right: true },
    ]) {
      const v = computeVelocity(keys(held));
      expect(Math.hypot(v.x, v.y)).toBeCloseTo(PLAYER_SPEED);
    }
  });

  it('should cancel opposite keys', () => {
    expect(computeVelocity(keys({ up: true, down: true }))).toEqual({ x: 0, y: 0 });
    expect(computeVelocity(keys({ left: true, right: true, down: true }))).toEqual({
      x: 0,
      y: PLAYER_SPEED,
    });
  });

  it('should use the given speed', () => {
    expect(computeVelocity(keys({ left: true }), 50)).toEqual({ x: -50, y: 0 });
  });
});
