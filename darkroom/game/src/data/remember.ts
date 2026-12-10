// People remember failure (Gameplay.md, from Hades). Only Kessler truly remembers: when an earlier loop
// went badly with someone, his opening line changes the next time he meets them. From loop 5, the ones who
// beat him before sense something too, a deja vu they can't place. They never say "loop".
// PLACEHOLDER LINES: the writing chat replaces these (Gameplay.md, People remember failure).

/** How an earlier loop went wrong with someone. */
export type Failure = 'beat' | 'walked' | 'away';

/** Kessler's opener, by who and by how it went last time. 'any' covers everyone without their own line. */
export const KESSLER_OPENER: Record<string, Partial<Record<Failure, string>>> = {
  moreau: { walked: 'Last time Moreau walked out on me with his lawyer. Not tonight.', beat: 'Moreau. Last time I let him get under my skin.' },
  vivian: { walked: 'Last time she walked out on me. Not tonight.', beat: 'Vivian. I lost my nerve with her once already.' },
  whitcomb: { walked: 'Whitcomb walked last time, smiling. He won’t be smiling tonight.', beat: 'Whitcomb. Last time he talked me in circles.' },
  deacon: { walked: 'The Deacon slipped me last time. I know his hymn now.', beat: 'The Deacon. Last time he prayed and I bled.' },
  nobody: { away: 'Last time he got away from me on the dock. I know which way he runs.', beat: 'This one put me on the boards last time.' },
  choirboy: { beat: 'The Choirboy. I still hear his song from last time.' },
  any: { beat: 'I know these guys. They put me down last time.', walked: 'Last time this went bad.', away: 'Last time this one got away.' },
};

/** What the ones who beat him say from loop 5: a deja vu they can't place. */
export const DEJA_VU: Record<string, string> = {
  moreau: 'Have we… no. Never mind. Ask your questions.',
  vivian: 'Funny. I feel like I’ve told you this before.',
  whitcomb: 'Have we met? You have one of those faces.',
  deacon: 'The Lord shows me your face, detective. I’ve seen it before tonight.',
  nobody: 'You again? No… who are you?',
  choirboy: 'I know that face. Where do I know that face from?',
  any: 'Have we done this before?',
};

export const DEJA_VU_LOOP = 5;
