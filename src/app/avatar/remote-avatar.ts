import { PlayerState } from '../multiplayer/protocol';
import { DIRECTIONS, Direction } from './animation';
import { DEFAULT_OUTFIT, OutfitId, isOutfit } from './outfits';

/** A remote player as the scene draws it, with only values the game knows about. */
export interface RemoteAvatar {
  id: string;
  pseudo: string;
  outfit: OutfitId;
  x: number;
  y: number;
  direction: Direction;
  moving: boolean;
}

/** Converts a received player state; an unknown outfit or direction falls back to the default. */
export function toRemoteAvatar(state: PlayerState): RemoteAvatar {
  return {
    id: state.id,
    pseudo: state.pseudo,
    outfit: isOutfit(state.outfit) ? state.outfit : DEFAULT_OUTFIT,
    x: state.x,
    y: state.y,
    direction: DIRECTIONS.includes(state.direction) ? state.direction : 'down',
    moving: Boolean(state.moving),
  };
}

/** Space between the top of the head and the name tag, in pixels. */
export const NAME_TAG_GAP = 2;

/**
 * Where the name tag goes (its bottom centre): centred above the head of an
 * avatar whose feet are at (x, y).
 */
export function nameTagPosition(x: number, y: number, avatarHeight: number): { x: number; y: number } {
  return { x, y: y - avatarHeight - NAME_TAG_GAP };
}
