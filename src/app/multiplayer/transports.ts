import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { Message, RealtimeTransport } from './protocol';

export const CHANNEL_NAME = 'mini-paris-rue-cler';
const EVENT = 'message';

/** Supabase Realtime (Broadcast) transport: works between different computers. */
export class SupabaseTransport implements RealtimeTransport {
  readonly name = 'Supabase';
  private readonly channel: RealtimeChannel;
  private subscribed = false;
  private pending?: Message;
  private callback?: (message: Message) => void;

  constructor(private readonly client: Pick<SupabaseClient, 'channel' | 'removeChannel'>) {
    this.channel = client.channel(CHANNEL_NAME, { config: { broadcast: { self: false } } });
    this.channel.on('broadcast', { event: EVENT }, ({ payload }) => this.callback?.(payload as Message));
    this.channel.subscribe((status) => {
      if (status !== 'SUBSCRIBED') return;
      this.subscribed = true;
      if (this.pending) this.send(this.pending);
      this.pending = undefined;
    });
  }

  send(message: Message): void {
    if (!this.subscribed) {
      // Only the latest state matters while we wait for the connection.
      this.pending = message;
      return;
    }
    void this.channel.send({ type: 'broadcast', event: EVENT, payload: message });
  }

  listen(callback: (message: Message) => void): void {
    this.callback = callback;
  }

  close(): void {
    void this.client.removeChannel(this.channel);
  }
}

/**
 * Local transport (BroadcastChannel): works between tabs of the same browser,
 * with no setup. Used when Supabase isn't configured.
 */
export class LocalTransport implements RealtimeTransport {
  readonly name = 'local';
  private readonly channel = new BroadcastChannel(CHANNEL_NAME);

  send(message: Message): void {
    this.channel.postMessage(message);
  }

  listen(callback: (message: Message) => void): void {
    this.channel.onmessage = (e: MessageEvent<Message>) => callback(e.data);
  }

  close(): void {
    this.channel.close();
  }
}
