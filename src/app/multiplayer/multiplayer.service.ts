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

export type PositionUpdate = Partial<Pick<PlayerState, 'x' | 'y' | 'direction' | 'moving'>>;

@Injectable({ providedIn: 'root' })
export class MultiplayerService implements OnDestroy {
  private readonly createTransport = inject(REALTIME_TRANSPORT);
  private transport?: RealtimeTransport;
  private me?: PlayerState;
  private lastSent = 0;
  private readonly lastHeard = new Map<string, number>();
  private timer?: ReturnType<typeof setInterval>;
  private readonly sayBye = () => this.leave();

  private readonly remotes = signal<ReadonlyMap<string, PlayerState>>(new Map());
  /** The other players on the map. */
  readonly remotePlayers = computed(() => [...this.remotes().values()]);
  readonly connected = signal(false);
  /** "Supabase" or "local". */
  readonly mode = signal('');

  async join(me: PlayerState): Promise<void> {
    this.leave();
    this.me = { ...me };
    const transport = await this.createTransport();
    this.transport = transport;
    this.mode.set(transport.name);
    transport.listen((m) => this.receive(m));
    this.connected.set(true);
    this.broadcast();
    this.timer = setInterval(() => this.tick(), TICK_MS);
    window.addEventListener('pagehide', this.sayBye);
  }

  /** Call every frame: sends the position if it changed, 10 times per second at most. */
  sendPosition(update: PositionUpdate): void {
    if (!this.me || !this.transport) return;
    const me = this.me;
    const changed = (Object.keys(update) as (keyof PositionUpdate)[]).some((k) => me[k] !== update[k]);
    Object.assign(me, update);
    if (changed && Date.now() - this.lastSent >= SEND_INTERVAL_MS) this.broadcast();
  }

  leave(): void {
    if (this.transport && this.me) {
      this.transport.send({ type: 'bye', id: this.me.id });
      this.transport.close();
    }
    clearInterval(this.timer);
    window.removeEventListener('pagehide', this.sayBye);
    this.transport = undefined;
    this.me = undefined;
    this.lastHeard.clear();
    this.remotes.set(new Map());
    this.connected.set(false);
  }

  ngOnDestroy(): void {
    this.leave();
  }

  private broadcast(): void {
    if (!this.me || !this.transport) return;
    this.lastSent = Date.now();
    this.transport.send({ type: 'state', player: { ...this.me } });
  }

  private receive(message: Message): void {
    if (message.type === 'bye') {
      this.remove(message.id);
      return;
    }
    const player = message.player;
    if (player.id === this.me?.id) return;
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
