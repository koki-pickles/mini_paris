import type { Direction } from '../avatar/animation';

/** What each player regularly sends to the others. */
export interface PlayerState {
  id: string;
  pseudo: string;
  /** Outfit id (see avatar/outfits.ts). */
  outfit: string;
  /** The 3 interests the player picked. */
  interests: string[];
  x: number;
  y: number;
  /** Direction the avatar faces, to play the right animation. */
  direction: Direction;
  moving: boolean;
  /** Whether the player stands in the restaurant door zone. */
  atDoor: boolean;
  /** Id of the player they are matched with, or null. */
  matchId: string | null;
  /** Time the player joined the map (ms), to break ties. */
  joinedAt: number;
}

export type Message = { type: 'state'; player: PlayerState } | { type: 'bye'; id: string };

/** A realtime channel: Supabase Realtime for real, a fake one in tests. */
export interface RealtimeTransport {
  /** Name shown in the UI ("Supabase" or "local"). */
  readonly name: string;
  send(message: Message): void;
  listen(callback: (message: Message) => void): void;
  close(): void;
}
