import { PositionUpdate } from '../multiplayer/multiplayer.service';
import { PlayerState } from '../multiplayer/protocol';

/** What the Phaser scene needs from the Angular side, so it doesn't depend on services. */
export interface GameSession {
  pseudo: string;
  /** The local player's outfit. */
  outfit: string;
  /** Called every frame with the local player's position. */
  sendPosition(position: PositionUpdate): void;
  /** The other players currently on the map. */
  remotePlayers(): readonly PlayerState[];
  /** Id of my match, or null while I have none. */
  matchId(): string | null;
}
