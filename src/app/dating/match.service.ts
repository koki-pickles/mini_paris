import { Injectable, computed, inject } from '@angular/core';
import { MultiplayerService } from '../multiplayer/multiplayer.service';
import { InterestsService } from './interests.service';
import { commonInterests, findMatch } from './matching';

/** The most compatible connected player, updated as players come and go. */
@Injectable({ providedIn: 'root' })
export class MatchService {
  private readonly multiplayer = inject(MultiplayerService);
  private readonly interestsService = inject(InterestsService);

  /** The matched player, or null while alone on the map. */
  readonly match = computed(() => findMatch(this.interestsService.interests(), this.multiplayer.remotePlayers()));

  /** Interests shared with the match. */
  readonly sharedInterests = computed(() => {
    const match = this.match();
    return match ? commonInterests(this.interestsService.interests(), match.interests) : [];
  });
}
