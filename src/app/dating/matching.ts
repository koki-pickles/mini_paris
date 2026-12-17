/** What matching needs to know about a player. */
export interface MatchCandidate {
  id: string;
  interests: readonly string[];
  /** Time the player joined the map (ms): the first to arrive wins a tie. */
  joinedAt: number;
}

/** Interests two players share, in the order of the first player's list. */
export function commonInterests(a: readonly string[], b: readonly string[]): string[] {
  return a.filter((interest) => b.includes(interest));
}

/** Compatibility score: the number of interests in common (0 to 3). */
export function matchScore(a: readonly string[], b: readonly string[]): number {
  return commonInterests(a, b).length;
}

/**
 * The connected player with the best score; on a tie, the first one to arrive.
 * Returns null when nobody else is on the map.
 */
export function findMatch<T extends MatchCandidate>(myInterests: readonly string[], others: readonly T[]): T | null {
  let best: T | null = null;
  let bestScore = -1;
  for (const other of others) {
    const score = matchScore(myInterests, other.interests);
    if (score > bestScore || (score === bestScore && best && other.joinedAt < best.joinedAt)) {
      best = other;
      bestScore = score;
    }
  }
  return best;
}
