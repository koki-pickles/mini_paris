import { animationKey, facingDirection } from './animation';

describe('facingDirection', () => {
  it.each([
    [{ x: 0, y: -1 }, 'up'],
    [{ x: 0, y: 1 }, 'down'],
    [{ x: -1, y: 0 }, 'left'],
    [{ x: 1, y: 0 }, 'right'],
  ] as const)('should face the way it walks (%o → %s)', (velocity, expected) => {
    expect(facingDirection(velocity, 'down')).toBe(expected);
  });

  it('should face left or right on a diagonal', () => {
    expect(facingDirection({ x: 1, y: -1 }, 'down')).toBe('right');
    expect(facingDirection({ x: -1, y: 1 }, 'up')).toBe('left');
  });

  it('should keep its direction when stopped', () => {
    expect(facingDirection({ x: 0, y: 0 }, 'left')).toBe('left');
    expect(facingDirection({ x: 0, y: 0 }, 'up')).toBe('up');
  });
});

describe('animationKey', () => {
  it('should pick the walking animation of the direction while moving', () => {
    expect(animationKey('mariniere', 'left', true)).toBe('mariniere-walk-left');
    expect(animationKey('mariniere', 'up', true)).toBe('mariniere-walk-up');
  });

  it('should pick the still pose of the direction when stopped', () => {
    expect(animationKey('mariniere', 'right', false)).toBe('mariniere-idle-right');
    expect(animationKey('mariniere', 'down', false)).toBe('mariniere-idle-down');
  });
});
