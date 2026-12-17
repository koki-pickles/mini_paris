import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { Message, PlayerState, RealtimeTransport } from './protocol';
import { REALTIME_TRANSPORT } from './transport.token';

/** Position is sent at most 10 times per second. */
export const SEND_INTERVAL_MS = 100;
/** Even when standing still, a player says it's still there every second. */
export const HEARTBEAT_INTERVAL_MS = 1000;
/** A player we haven't heard from for this long is removed from the map. */
export const TIMEOUT_MS = 4000;
/** How often heartbeats and timeouts are checked. */
const TICK_MS = 500;

export type PositionUpdate = Partial<Pick<PlayerState, 'x' | 'y' | 'direction' | 'moving' | 'atDoor' | 'matchId'>>;

@Injectable({ providedIn: 'root' })
export class MultiplayerService implements OnDestroy {
  private readonly createTransport = inject(REALTIME_TRANSPORT);
  private transport?: RealtimeTransport;
  private state?: PlayerState;
  private lastSent = 0;
  private readonly lastHeard = new Map<string, number>();
  private timer?: ReturnType<typeof setInterval>;
  private readonly sayBye = () => this.leave();

  private readonly remotes = signal<ReadonlyMap<string, PlayerState>>(new Map());
  /** The other players on the map. */
  readonly remotePlayers = computed(() => [...this.remotes().values()]);
  private readonly self = signal<PlayerState | null>(null);
  /** My own state, refreshed when I join and when my door or match state changes. */
  readonly me = this.self.asReadonly();
  readonly connected = signal(false);
  /** "Supabase" or "local". */
  readonly mode = signal('');

  async join(me: PlayerState): Promise<void> {
    this.leave();
    this.state = { ...me };
    this.self.set({ ...me });
    const transport = await this.createTransport();
    this.transport = transport;
    this.mode.set(transport.name);
    transport.listen((m) => this.receive(m));
    this.connected.set(true);
    this.broadcast();
    this.timer = setInterval(() => this.tick(), TICK_MS);
    window.addEventListener('pagehide', this.sayBye);
  }

  /** Call every frame: sends the position (and door / match state) if it changed, 10 times per second at most. */
  sendPosition(update: PositionUpdate): void {
    if (!this.state || !this.transport) return;
    const state = this.state;
    const changedKeys = (Object.keys(update) as (keyof PositionUpdate)[]).filter((k) => state[k] !== update[k]);
    const changed = changedKeys.length > 0;
    Object.assign(state, update);
    // Only door and match changes are watched by the UI: no need to notify it every frame.
    if (changedKeys.some((k) => k === 'atDoor' || k === 'matchId')) this.self.set({ ...state });
    if (changed && Date.now() - this.lastSent >= SEND_INTERVAL_MS) this.broadcast();
  }

  leave(): void {
    if (this.transport && this.state) {
      this.transport.send({ type: 'bye', id: this.state.id });
      this.transport.close();
    }
    clearInterval(this.timer);
    window.removeEventListener('pagehide', this.sayBye);
    this.transport = undefined;
    this.state = undefined;
    this.self.set(null);
    this.lastHeard.clear();
    this.remotes.set(new Map());
    this.connected.set(false);
  }

  ngOnDestroy(): void {
    this.leave();
  }

  private broadcast(): void {
    if (!this.state || !this.transport) return;
    this.lastSent = Date.now();
    this.transport.send({ type: 'state', player: { ...this.state } });
  }

  private receive(message: Message): void {
    if (message.type === 'bye') {
      this.remove(message.id);
      return;
    }
    const player = message.player;
    if (player.id === this.state?.id) return;
    const isNew = !this.remotes().has(player.id);
    this.lastHeard.set(player.id, Date.now());
    this.remotes.update((m) => new Map(m).set(player.id, player));
    // Say hello to newcomers right away instead of waiting for the next heartbeat.
    if (isNew) this.broadcast();
  }

  private tick(): void {
    const now = Date.now();
    if (now - this.lastSent >= HEARTBEAT_INTERVAL_MS) this.broadcast();
    for (const [id, heard] of this.lastHeard) {
      if (now - heard > TIMEOUT_MS) this.remove(id);
    }
  }

  private remove(id: string): void {
    this.lastHeard.delete(id);
    if (!this.remotes().has(id)) return;
    this.remotes.update((m) => {
      const copy = new Map(m);
      copy.delete(id);
      return copy;
    });
  }
}
