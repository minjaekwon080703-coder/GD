// The black cat (Dec 17, 2026, thread "Design the black cat guide"; the person picked 1a 2a 3a 4a 5a 6a 7b).
// Kessler's guide. It talks only to him, calls him Walter, and its advice is good tonight and bad for good: it puts a
// paw on Dirty cards and on the endings Burned, The new fixer and Silent dawn. It is never said what it is. Hints only:
// it won't go into the chapel, it knows what Crane will say, matches won't light near it, its eyes go from yellow to
// orange-red as Guilt stacks, and it is in the film strip of all three of its endings.
// For the other four heroes it is only a black cat on a step: no lines, no gifts, no role.
// Every line here is a DRAFT (invented); the Word doc is project files darkroom/black-cat/.
import type { StopKind } from './night';

export const CAT = {
  /** The talking cat is on (Kessler). tests/setup.ts turns it off so the older rule tests keep their numbers. */
  on: true,
  /** Nerve for playing the card it put its paw on (that turn). */
  pawNerve: 1,
  /** Its first gift: the tobacco tin behind the loose brick, the first time you follow it from this loop on. */
  stashLoop: 2,
  stash: 30,
  /** After the tin: what following it gives each time, and the Guilt it quietly costs. */
  gift: 5,
  followGuilt: 1,
} as const;

/** Its eyes: yellow at no Guilt, slowly orange, then red at the worst tier (75). */
export function catEye(guilt: number): string {
  const k = Math.max(0, Math.min(1, guilt / 75));
  const a = [240, 210, 40], m = [240, 125, 30], b = [226, 40, 22];
  const mix = (p: number[], q: number[], t: number): number[] => p.map((v, i) => Math.round(v + (q[i]! - v) * t));
  const c = k < 0.5 ? mix(a, m, k * 2) : mix(m, b, (k - 0.5) * 2);
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Who teaches each tutorial line (Kessler): the voice on the phone keeps the case, the cat takes the street. */
export const TUTOR_WHO: Record<string, 'phone' | 'cat'> = {
  clock: 'phone', goal: 'phone', crane: 'phone', lead: 'phone', keep: 'phone',
  talk: 'cat', heat: 'cat', memory: 'cat', loose: 'cat', boss: 'cat', tonight: 'cat',
};
/** Rule ladder lines are the cat's too (key rule-<id>). */
export const tutorWho = (key: string): 'phone' | 'cat' => TUTOR_WHO[key] ?? (key.startsWith('rule-') ? 'cat' : 'phone');

/** Kessler's tutorial, re-voiced for the split. The phone talks like the voice at ten; the cat talks to Walter. */
export const TUTOR_SAID: Record<string, string> = {
  clock: 'Ten o’clock, Walter. Eight hours to six. Every stop eats minutes and every fight eats more. At six it all goes back.',
  goal: 'The line on your map is the case. Motive, means, opportunity. Whichever is thinnest is tonight’s work.',
  crane: 'Three fifteen. Silas Crane dies at three fifteen, every night, wherever you are.',
  lead: 'A lead, not the goods. He needs a few nights to sweat. Your case board knows which night.',
  keep: 'Six o’clock. Everything goes back. You keep one card, if you pick it now.',
  talk: 'One sit-down a night, Walter. If they walk out on you, that was still your one. Pick the chair before you sit in it.',
  heat: 'Feel that? Every fight you pick, somebody notices. Too much Heat and they come looking for you. I’d keep it low. Or don’t. I’m only a cat.',
  memory: 'You caught a lie. Hold on to it. Next loop it sits down at the table with you. That’s a fair trade, isn’t it?',
  loose: 'A scrap from some tough’s pocket. Pin it with the other loose ends. Things you find on the floor are free, Walter. Mostly.',
  boss: 'You missed your shot. One go at the big ones a night. There’s always tomorrow. There’s always another tomorrow.',
  tonight: 'Every night has its own trouble from here on. The card on your map says what tonight’s is. Read the small print. I always do.',
};
/** The rule ladder, said by the cat (by rule id). */
export const RULE_SAID: Record<string, string> = {
  patrols: 'Patrols are out now, Walter. You start the night a little warm. Don’t look at me. I didn’t call them.',
  'late-crews': 'After one o’clock the crews come out harder. Get your fighting done early, or get it done mean.',
  wary: 'They remember your face now. Anybody you broke before sits down tougher. People hold a grudge. I never do.',
};

/** One tip a night, said when the map first comes up. It names the stop it is sitting on. */
export const CAT_TIP: Partial<Record<StopKind, string>> & { any: string } = {
  any: 'I’ll be on the step at the [stop] tonight, Walter. Come and see me. I’ve got something for you.',
  fight: 'A street fight, Walter. Go and win something. Winners get to keep things.',
  pawn: 'The pawn shop tonight, Walter. A man with your hands shouldn’t walk around with empty pockets.',
  pub: 'The pub. Somebody in there is losing at cards. It might as well be to you.',
  chapel: 'The chapel. I’ll wait on the step, though. I never cared for candles.',
  darkroom: 'Your darkroom. Print something, Walter. You used to be good at that.',
  studio: 'The photo studio. Moreau keeps a drawer he doesn’t lock. Tell him I said so.',
  hotel: 'The hotel bar. The widow drinks alone. Lonely people say things.',
  courier: 'The Courier. Newspapermen sell anything, even what they don’t own.',
  jazz: 'The jazz club. The Deacon never takes his eyes off the door. Make him.',
  phone: 'The phone booth on the corner. Pick it up before it rings. I do.',
  evidence: 'The evidence room. Nobody counts what’s in the boxes. Nobody, Walter.',
  precinct: 'The precinct. You know the way in. You built half the doors.',
};

/** When you walk onto its stop. The first time it happens in a game, a match won't light while it watches. */
export const CAT_MATCH = 'You strike a match for a smoke. It won’t catch. Not until the cat looks away. Then it lights on the first try.';
export const CAT_STASH_LINE = 'See? I keep my word, Walter. A loose brick, a tobacco tin. Thirty dollars, on the house.';
export const CAT_FOLLOW: string[] = [
  'Good. You came. Five dollars, on the house. Don’t thank me. We’ll settle up later.',
  'Here. A little something for your trouble. Consider it an advance.',
  'You always come when I call. I like that in a man. Take this.',
  'Five dollars. Hardly worth counting. So don’t count it. I will.',
];
/** The chapel: it stays outside, once a night. */
export const CAT_CHAPEL = 'The cat stops on the chapel step and won’t come any further. “I’ll wait out here, Walter. Say one for me. Or don’t.”';

/** In fights, once a fight, by Guilt tier: it puts a paw on the card it likes. */
export const CAT_PAW: Record<number, string[]> = {
  0: ['That one, Walter. Trust me.', 'Play the one under my paw. You’ll feel better.', 'Go on. That one’s good for you. Tonight, anyway.'],
  1: ['That one. He’d do worse to you and sleep fine after.', 'Under my paw. Nobody in this city is counting.', 'That one. Quick and quiet, the way you like it.'],
  2: ['There you are. I wondered where you’d got to. That one.', 'Remember how this feels? You used to like it. That one.', 'Put your weight on him, Walter. It’s what you’re for.'],
  3: ['We built a career on this. Don’t get shy now.', 'Don’t look at me like that. You picked it up. I only pointed.', 'That one. You leaned on Abrams once. Look how quiet he went.'],
};
/** When it pays you for following its paw. */
export const CAT_PAID = 'The cat purrs. Somewhere a match goes out.';
/** In an interrogation it may slide a free Dirty card under your hand instead, by Guilt tier (the old self's old offer). */
export const CAT_OFFER: Record<number, string[]> = {
  0: ['You’re asking him nicely. Since when do we ask nicely? Here. On the house.', 'This would go quicker my way. Take this one. No charge.'],
  1: ['He’s lying to you, Walter. Make it cost him. This one’s free.', 'Shut the door. Nobody needs to see this part. Here.'],
  2: ['Use your hands. They still know the way. Here, on the house.', 'You used to get a confession before the coffee went cold. Take it.'],
  3: ['This is who you are. The rest is a coat you put on. Here.', 'Watch him sweat. Tell me you don’t like it. Free, Walter. Always free.'],
};

/** At the ending choices: what it says, and the pick it puts its paw on. */
export const CAT_SCENE: Partial<Record<'crane' | 'negative' | 'call' | 'confess', { line: string; paw: string[] }>> = {
  crane: { line: 'Watch. He’ll tell you to get your book out. Not theirs. Yours.', paw: [] },
  negative: { line: 'It’s only paper, Walter. Paper burns. And that chair has been warm for years.', paw: ['burn', 'chair'] },
  call: { line: 'Hang it up, Walter. Nobody on that line has ever done you any good.', paw: ['hang'] },
  confess: { line: 'Put the pen down. Walk out into the morning. It’s a lovely morning. I made sure.', paw: ['walk'] },
};

/** Its cameo in the film strip of the three endings it leads to (screens/ending.ts). */
export const CAT_ENDINGS = ['burned', 'new-fixer', 'silent-dawn'] as const;
