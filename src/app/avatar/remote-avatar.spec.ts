import { PlayerState } from '../multiplayer/protocol';
import { NAME_TAG_GAP, nameTagPosition, toRemoteAvatar } from './remote-avatar';

const state: PlayerState = {
  id: 'c',
  pseudo: 'Cyrine',
  outfit: 'impermeable',
  interests: ['Cuisine', 'Sport', 'Musique'],
  x: 600,
  y: 500,
  direction: 'left',
  moving: true,
  atDoor: false,
  matchId: null,
  joinedAt: 0,
};

describe('toRemoteAvatar', () => {
  it('should keep the outfit, pseudo, position and animation of the message', () => {
    expect(toRemoteAvatar(state)).toEqual({
      id: 'c',
      pseudo: 'Cyrine',
      outfit: 'impermeable',
      x: 600,
      y: 500,
      direction: 'left',
      moving: true,
    });
  });

  it('should show the default outfit for an unknown outfit', () => {
    expect(toRemoteAvatar({ ...state, outfit: 'pyjama' }).outfit).toBe('mariniere');
  });

  it('should show the default outfit when the outfit is missing', () => {
    const { outfit: _, ...withoutOutfit } = state;
    expect(toRemoteAvatar(withoutOutfit as PlayerState).outfit).toBe('mariniere');
  });

  it('should face down for an unknown direction', () => {
    expect(toRemoteAvatar({ ...state, direction: 'nord' as PlayerState['direction'] }).direction).toBe('down');
  });
});

describe('nameTagPosition', () => {
  it('should centre the tag just above the head', () => {
    expect(nameTagPosition(600, 500, 48)).toEqual({ x: 600, y: 500 - 48 - NAME_TAG_GAP });
  });

  it('should follow the avatar', () => {
    const a = nameTagPosition(100, 400, 48);
    const b = nameTagPosition(130, 420, 48);
    expect([b.x - a.x, b.y - a.y]).toEqual([30, 20]);
  });
});
