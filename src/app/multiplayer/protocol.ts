/** What each player regularly sends to the others. */
export interface PlayerState {
  id: string;
  pseudo: string;
  x: number;
  y: number;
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
