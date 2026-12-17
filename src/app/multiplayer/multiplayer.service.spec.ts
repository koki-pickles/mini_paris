import { TestBed } from '@angular/core/testing';
import { FakeTransport } from './fake-transport';
import { HEARTBEAT_INTERVAL_MS, MultiplayerService, SEND_INTERVAL_MS, TIMEOUT_MS } from './multiplayer.service';
import { PlayerState } from './protocol';
import { REALTIME_TRANSPORT } from './transport.token';

const me: PlayerState = { id: 'moi', pseudo: 'koki', outfit: 'mariniere', interests: ['Cuisine', 'Voyage', 'Mode'], x: 100, y: 480, joinedAt: 1, direction: 'down', moving: false, atDoor: false, matchId: null };
const other: PlayerState = { id: 'autre', pseudo: 'Cyrine', outfit: 'impermeable', interests: ['Cuisine', 'Sport', 'Musique'], x: 300, y: 500, joinedAt: 2, direction: 'down', moving: false, atDoor: false, matchId: null };

describe('MultiplayerService', () => {
  let service: MultiplayerService;
  let transport: FakeTransport;
  const states = () => transport.sent.filter((m) => m.type === 'state');

  beforeEach(async () => {
    vi.useFakeTimers();
    transport = new FakeTransport();
    TestBed.configureTestingModule({
      providers: [{ provide: REALTIME_TRANSPORT, useValue: async () => transport }],
    });
    service = TestBed.inject(MultiplayerService);
    await service.join(me);
  });

  afterEach(() => {
    service.leave();
    vi.useRealTimers();
  });

  it('should announce itself when joining', () => {
    expect(service.connected()).toBe(true);
    expect(service.mode()).toBe('test');
    expect(transport.sent).toEqual([{ type: 'state', player: me }]);
  });

  it('should send its position when it changes, 10 times per second at most', () => {
    vi.advanceTimersByTime(SEND_INTERVAL_MS);
    service.sendPosition({ x: 110 });
    expect(states().at(-1)).toEqual({ type: 'state', player: { ...me, x: 110 } });

    service.sendPosition({ x: 120 }); // too soon
    expect(states().length).toBe(2);

    vi.advanceTimersByTime(SEND_INTERVAL_MS);
    service.sendPosition({ x: 130 });
    expect(states().length).toBe(3);
    expect(states().at(-1)).toEqual({ type: 'state', player: { ...me, x: 130 } });
  });

  it('should not resend an unchanged position, but keep sending a heartbeat', () => {
    vi.advanceTimersByTime(SEND_INTERVAL_MS);
    service.sendPosition({ x: me.x, y: me.y });
    expect(states().length).toBe(1);
    vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS);
    expect(states().length).toBe(2);
  });

  it('should add a remote player and answer the newcomer right away', () => {
    transport.deliver({ type: 'state', player: other });
    expect(service.remotePlayers()).toEqual([other]);
    expect(states().length).toBe(2);
  });

  it('should update a remote player that moves', () => {
    transport.deliver({ type: 'state', player: other });
    transport.deliver({ type: 'state', player: { ...other, x: 320 } });
    expect(service.remotePlayers()).toEqual([{ ...other, x: 320 }]);
  });

  it('should ignore its own messages', () => {
    transport.deliver({ type: 'state', player: me });
    expect(service.remotePlayers()).toEqual([]);
  });

  it('should remove a remote player that says goodbye', () => {
    transport.deliver({ type: 'state', player: other });
    transport.deliver({ type: 'bye', id: other.id });
    expect(service.remotePlayers()).toEqual([]);
  });

  it('should remove a remote player that stops sending, in less than 5 seconds', () => {
    transport.deliver({ type: 'state', player: other });
    vi.advanceTimersByTime(TIMEOUT_MS + 500);
    expect(TIMEOUT_MS + 500).toBeLessThan(5000);
    expect(service.remotePlayers()).toEqual([]);
  });

  it('should say goodbye and close the channel when leaving or closing the tab', () => {
    window.dispatchEvent(new Event('pagehide'));
    expect(transport.sent.at(-1)).toEqual({ type: 'bye', id: me.id });
    expect(transport.closed).toBe(true);
    expect(service.connected()).toBe(false);
  });

  it('should expose its own door and match state', () => {
    vi.advanceTimersByTime(SEND_INTERVAL_MS);
    service.sendPosition({ atDoor: true, matchId: 'autre' });
    expect(service.me()).toMatchObject({ atDoor: true, matchId: 'autre' });
    expect(states().at(-1)).toMatchObject({ player: { atDoor: true, matchId: 'autre' } });
  });
});
