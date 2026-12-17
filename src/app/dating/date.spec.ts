import { DatePlayer, dateStatus } from './date';

const me = (atDoor: boolean, matchId: string | null = 'c'): DatePlayer => ({ id: 'moi', matchId, atDoor });
const cyrine = (atDoor: boolean, matchId: string | null = 'moi'): DatePlayer => ({ id: 'c', matchId, atDoor });
const kenza = (atDoor: boolean): DatePlayer => ({ id: 'k', matchId: null, atDoor });

describe('dateStatus', () => {
  it('should do nothing while I am not at the door', () => {
    expect(dateStatus(me(false), [cyrine(true)])).toBe('none');
  });

  it('should wait for my match when I am alone at the door', () => {
    expect(dateStatus(me(true), [cyrine(false)])).toBe('waiting');
  });

  it('should wait when my match has left the map', () => {
    expect(dateStatus(me(true), [])).toBe('waiting');
  });

  it('should start the date when my match and I are both at the door', () => {
    expect(dateStatus(me(true), [cyrine(true)])).toBe('started');
  });

  it('should start for both players', () => {
    expect(dateStatus(cyrine(true), [me(true)])).toBe('started');
  });

  it('should not start with an unmatched player at the door', () => {
    expect(dateStatus(me(true), [cyrine(false), kenza(true)])).toBe('waiting');
  });

  it('should do nothing for an unmatched player at the door', () => {
    expect(dateStatus(kenza(true), [me(true), cyrine(true)])).toBe('none');
  });

  it('should not start if my match is matched with someone else', () => {
    expect(dateStatus(me(true), [cyrine(true, 'k')])).toBe('waiting');
  });
});
