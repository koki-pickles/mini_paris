import type { SupabaseClient } from '@supabase/supabase-js';
import { Message } from './protocol';
import { CHANNEL_NAME, SupabaseTransport } from './transports';

/** Simulated Supabase client: just enough of the Realtime channel API. */
function fakeSupabase() {
  const channel = {
    handler: undefined as undefined | ((e: { payload: unknown }) => void),
    status: undefined as undefined | ((s: string) => void),
    on: vi.fn(function (this: unknown, _type: string, _filter: unknown, handler: (e: { payload: unknown }) => void) {
      channel.handler = handler;
      return channel;
    }),
    subscribe: vi.fn((cb: (s: string) => void) => {
      channel.status = cb;
      return channel;
    }),
    send: vi.fn(async () => 'ok'),
  };
  const client = { channel: vi.fn(() => channel), removeChannel: vi.fn(async () => 'ok') };
  return { client, channel };
}

const state: Message = { type: 'state', player: { id: 'a', pseudo: 'koki', outfit: 'mariniere', interests: ['Cuisine', 'Voyage', 'Mode'], x: 1, y: 2, joinedAt: 0, direction: 'down', moving: false, atDoor: false, matchId: null } };

describe('SupabaseTransport', () => {
  it('should join the broadcast channel without echoing its own messages', () => {
    const { client } = fakeSupabase();
    new SupabaseTransport(client as unknown as SupabaseClient);
    expect(client.channel).toHaveBeenCalledWith(CHANNEL_NAME, { config: { broadcast: { self: false } } });
  });

  it('should keep only the latest message until subscribed, then send it', () => {
    const { client, channel } = fakeSupabase();
    const transport = new SupabaseTransport(client as unknown as SupabaseClient);
    transport.send({ type: 'bye', id: 'old' });
    transport.send(state);
    expect(channel.send).not.toHaveBeenCalled();
    channel.status!('SUBSCRIBED');
    expect(channel.send).toHaveBeenCalledTimes(1);
    expect(channel.send).toHaveBeenCalledWith({ type: 'broadcast', event: 'message', payload: state });
  });

  it('should pass received broadcasts to the listener', () => {
    const { client, channel } = fakeSupabase();
    const transport = new SupabaseTransport(client as unknown as SupabaseClient);
    const received: Message[] = [];
    transport.listen((m) => received.push(m));
    channel.handler!({ payload: state });
    expect(received).toEqual([state]);
  });

  it('should remove the channel when closed', () => {
    const { client, channel } = fakeSupabase();
    new SupabaseTransport(client as unknown as SupabaseClient).close();
    expect(client.removeChannel).toHaveBeenCalledWith(channel);
  });
});
