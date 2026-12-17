/** What deciding about the date needs to know about a player. */
export interface DatePlayer {
  id: string;
  /** Id of the player they are matched with, or null. */
  matchId: string | null;
  /** Whether they stand in the restaurant door zone. */
  atDoor: boolean;
}

/**
 * - 'none': I'm not at the door, or I have no match (an unmatched player at the door triggers nothing).
 * - 'waiting': I'm at the door, my match isn't (yet).
 * - 'started': my match and I are both at the door, matched with each other.
 */
export type DateStatus = 'none' | 'waiting' | 'started';

export function dateStatus(me: DatePlayer, others: readonly DatePlayer[]): DateStatus {
  if (!me.atDoor || !me.matchId) return 'none';
  const partner = others.find((o) => o.id === me.matchId);
  return partner?.atDoor && partner.matchId === me.id ? 'started' : 'waiting';
}
