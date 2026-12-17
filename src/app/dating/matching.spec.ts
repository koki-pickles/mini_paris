import { MatchCandidate, commonInterests, findMatch, matchScore } from './matching';

const me = ['Cuisine', 'Voyage', 'Mode'];
const player = (id: string, interests: string[], joinedAt: number): MatchCandidate => ({ id, interests, joinedAt });

describe('matchScore', () => {
  it.each([
    [['Sport', 'Art', 'Danse'], 0],
    [['Cuisine', 'Art', 'Danse'], 1],
    [['Danse', 'Voyage', 'Cuisine'], 2],
    [['Mode', 'Cuisine', 'Voyage'], 3],
  ])('should count the interests in common (%o → %i)', (theirs, expected) => {
    expect(matchScore(me, theirs)).toBe(expected);
  });
});

describe('commonInterests', () => {
  it('should list the shared interests', () => {
    expect(commonInterests(me, ['Mode', 'Sport', 'Cuisine'])).toEqual(['Cuisine', 'Mode']);
    expect(commonInterests(me, ['Sport', 'Art', 'Danse'])).toEqual([]);
  });
});

describe('findMatch', () => {
  it('should return null when nobody else is on the map', () => {
    expect(findMatch(me, [])).toBeNull();
  });

  it('should propose the player with the best score', () => {
    const others = [
      player('a', ['Sport', 'Art', 'Danse'], 1),
      player('b', ['Cuisine', 'Voyage', 'Art'], 2),
      player('c', ['Cuisine', 'Art', 'Danse'], 3),
    ];
    expect(findMatch(me, others)?.id).toBe('b');
  });

  it('should propose the first to arrive on a tie', () => {
    const others = [player('late', ['Cuisine', 'Art', 'Danse'], 50), player('early', ['Mode', 'Art', 'Danse'], 10)];
    expect(findMatch(me, others)?.id).toBe('early');
  });

  it('should still propose the only other player with 0 interests in common', () => {
    expect(findMatch(me, [player('a', ['Sport', 'Art', 'Danse'], 1)])?.id).toBe('a');
  });

  it('should prefer 3 in common over an earlier arrival with fewer', () => {
    const others = [player('early', ['Cuisine', 'Art', 'Danse'], 1), player('perfect', ['Mode', 'Voyage', 'Cuisine'], 9)];
    expect(findMatch(me, others)?.id).toBe('perfect');
  });
});
