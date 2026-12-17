import { TestBed } from '@angular/core/testing';
import { FakeTransport } from '../multiplayer/fake-transport';
import { MultiplayerService } from '../multiplayer/multiplayer.service';
import { PlayerState } from '../multiplayer/protocol';
import { REALTIME_TRANSPORT } from '../multiplayer/transport.token';
import { InterestsService } from './interests.service';
import { MatchService } from './match.service';

const base = { outfit: 'mariniere', x: 0, y: 0, direction: 'down', moving: false, atDoor: false, matchId: null } as const;
const me: PlayerState = { ...base, id: 'moi', pseudo: 'koki', interests: ['Cuisine', 'Voyage', 'Mode'], joinedAt: 1 };
const cyrine: PlayerState = { ...base, id: 'c', pseudo: 'Cyrine', interests: ['Cuisine', 'Mode', 'Art'], joinedAt: 2 };
const kenza: PlayerState = { ...base, id: 'k', pseudo: 'Kenza', interests: ['Sport', 'Voyage', 'Art'], joinedAt: 3 };

describe('MatchService', () => {
  let transport: FakeTransport;
  let service: MatchService;

  beforeEach(async () => {
    localStorage.clear();
    transport = new FakeTransport();
    TestBed.configureTestingModule({ providers: [{ provide: REALTIME_TRANSPORT, useValue: async () => transport }] });
    TestBed.inject(InterestsService).setInterests(me.interests);
    await TestBed.inject(MultiplayerService).join(me);
    service = TestBed.inject(MatchService);
  });

  afterEach(() => {
    TestBed.inject(MultiplayerService).leave();
    localStorage.clear();
  });

  it('should have no match while alone', () => {
    expect(service.match()).toBeNull();
    expect(service.sharedInterests()).toEqual([]);
  });

  it('should match the most compatible connected player and list the shared interests', () => {
    transport.deliver({ type: 'state', player: kenza });
    transport.deliver({ type: 'state', player: cyrine });
    expect(service.match()?.pseudo).toBe('Cyrine');
    expect(service.sharedInterests()).toEqual(['Cuisine', 'Mode']);
  });

  it('should pick someone else when the match leaves', () => {
    transport.deliver({ type: 'state', player: kenza });
    transport.deliver({ type: 'state', player: cyrine });
    transport.deliver({ type: 'bye', id: 'c' });
    expect(service.match()?.pseudo).toBe('Kenza');
  });
});
