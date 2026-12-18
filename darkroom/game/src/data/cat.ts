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
  /** In fights it comes and goes (Dec 18): turns it stays once it has put its paw down, then turns it's away. */
  stay: [1, 2] as [number, number],
  away: [1, 3] as [number, number],
  /** Its suggestions come less often (Dec 18): the share of fights it offers one at all, and on a turn with no Dirty
   *  card in hand the odds it points at a clean one anyway (otherwise it waits). */
  suggestOdds: 55,
  cleanOdds: 10,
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
  goal: 'Your case board on the wall says what the case needs. Motive, means, opportunity. Whichever is thinnest is tonight’s work.',
  lens: 'Small print, Walter? Hold Z. Your glass comes up under your hand, big, for as long as you hold it.',
  crane: 'Three fifteen. Silas Crane dies at three fifteen, every night, wherever you are.',
  lead: 'A lead, not the goods. He needs a few nights to sweat. Your case board knows which night.',
  keep: 'Six o’clock. Everything goes back. You keep one card, if you pick it now.',
  talk: 'One sit-down a night, Walter. If they walk out, that was still your one. Choose with care.',
  heat: 'Heat, Walter. Every fight you pick, somebody notices. Too much and they come looking. Keep it quiet.',
  memory: 'You caught a lie. You keep it now. Next loop it comes back to his table with you.',
  loose: 'A scrap from some tough’s pocket. It goes on your case board, with the loose ends.',
  boss: 'You missed. One try at the big ones a night, Walter. There’s always tomorrow. I promise.',
  tonight: 'From now on every night has its own trouble. The red card on your case board says what it is.',
};
/** The rule ladder, said by the cat (by rule id). */
export const RULE_SAID: Record<string, string> = {
  patrols: 'The patrols are out now. Every night starts at Heat 1, Walter. It isn’t fair. I notice.',
  'late-crews': 'After one o’clock the street crews get tougher. Do your fighting early, Walter.',
  wary: 'They remember your face now. Anyone you broke before sits down harder. I only keep accounts.',
};

/** One tip a night, said when the map first comes up. It names the stop it is sitting on. */
/** The cat on the office windowsill (Dec 18 playtest: it said the same line every time). Asked again, it goes round
 *  these; the first and every fourth time it says tonight's tip itself. */
export const CAT_SILL: string[] = [
  'Don’t look at me like that, Walter. I told you where to go tonight. I don’t say a thing twice for nothing.',
  'The rain won’t stop on my account. Go on. You know where I’ll be.',
  'I put a little something aside for you. Every night. Who else does that for you, Walter?',
];
export const CAT_SILL_NO_TIP: string[] = [
  'It watches the rain, or you. Its eyes catch the lamp.',
  'It licks a paw and looks at the door, as if someone is late.',
  'It turns its head to the window. A car has been under that lamp since ten.',
];
export const CAT_TIP: Partial<Record<StopKind, string>> & { any: string } = {
  any: 'There’s a stop on the [stop] tonight, Walter. I’ll be waiting on the step. Come see me. I’ve put something aside for you.',
  fight: 'There’s a fight on your way tonight, Walter. Go on and win it. You’ve been losing for so long. You’ve earned one.',
  pawn: 'Go by the pawn shop tonight. A man like you shouldn’t walk these streets with empty pockets. I’ll be on the step.',
  pub: 'The pub, Walter. Somebody in there is losing at cards. Better it’s to you than to some stranger, don’t you think?',
  chapel: 'The chapel tonight. I’ll wait for you on the step. I never did care for candles. They ask too many questions.',
  darkroom: 'Go back to your darkroom tonight. Print something. You used to be so good at that, before they took it from you.',
  studio: 'The photo studio. Moreau keeps a drawer he never locks. He’d want you to have a look. He just doesn’t know it yet.',
  hotel: 'The hotel bar tonight. The widow drinks alone. Lonely people tell you things, Walter, if you’re kind to them. Be kind.',
  courier: 'The Courier building. Newspapermen will sell you anything, even things that aren’t theirs. I’ll be outside.',
  jazz: 'The jazz club. The Deacon never takes his eyes off the door. Give him something worth looking at.',
  phone: 'The phone booth on the corner. Pick it up before it rings, Walter. That’s what I always do.',
  evidence: 'The evidence room tonight. Nobody counts what’s in the boxes. Nobody at all. You can trust me on that.',
  precinct: 'The precinct. You know every door in that building. You built half of them. Go on home, in a way.',
};

/** When you walk onto its stop. The first time it happens in a game, a match won't light while it watches. */
export const CAT_MATCH = 'You strike a match for a smoke. It won’t catch. The cat watches you try three times, purring. When it looks away, the match lights on its own.';
export const CAT_STASH_LINE = 'There. Behind that loose brick, a tobacco tin. Thirty dollars. I told you I’d look after you, Walter. I always keep my word.';
export const CAT_FOLLOW: string[] = [
  'You came. I knew you would. Five dollars, on the house. Don’t thank me. Friends don’t keep count. Well. I do.',
  'Here, a little something for your trouble. Think of it as an advance. You’re good for it, Walter. I’ve always known that.',
  'You always come when I call. That’s a rare thing in this city. Take this. You’ve had so little given to you.',
  'Five dollars. Hardly worth mentioning. So don’t mention it. Let me worry about the arithmetic.',
]
/** The chapel: it stays outside, once a night. */
export const CAT_CHAPEL = 'The cat stops on the chapel step and won’t come any further. “Go on in, Walter. I’ll wait right here. Say one for me, if you like. It won’t take.”';

/** In fights, once a fight, by Guilt tier: it puts a paw on the card it likes. */
export const CAT_PAW: Record<number, string[]> = {
  0: ['This one, Walter. Trust me. It will make you feel better.', 'The one under my paw. You’re tired. Let it do the work for you.', 'That one. Quick, and then it’s over, and you can rest.'],
  1: ['That one. He would do worse to you and sleep soundly after. You know he would.', 'Under my paw. Nobody in this city is keeping count. Only me, and I forgive easily.', 'This one. You don’t have to be good every minute, Walter. Nobody is.'],
  2: ['There you are. I missed you. This one, like before.', 'Remember how this felt? You used to like it. It’s all right to like it.', 'Put your weight on him, Walter. That’s what those hands are for. That’s what you’re for.'],
  3: ['We built a whole life on this, you and I. Don’t go shy on me now.', 'Don’t look at me like that. You picked it up. I only showed you where it was.', 'That one. You leaned on a man like this once, remember? And you slept fine after.'],
}
/** When it pays you for following its paw. */
export const CAT_PAID = 'The cat purrs, low and pleased. Somewhere a match goes out.';
/** In an interrogation it may slide a free Dirty card under your hand instead, by Guilt tier (the old self's old offer). */
export const CAT_OFFER: Record<number, string[]> = {
  0: ['You’re asking him so nicely. You don’t have to, you know. Here. On the house.', 'This would go easier my way, Walter. Take it. No charge. Not tonight.'],
  1: ['He’s lying to you, and you’re too tired for liars. Make it cost him. This one’s free.', 'Close the door. Nobody needs to see this part. Here, I brought you something.'],
  2: ['Use your hands. They still remember the way. Here, on the house.', 'You used to get a confession before the coffee went cold. Let me give you back the old days.'],
  3: ['This is who you are, Walter. Everything else is a coat you put on in the morning. Here.', 'Watch him sweat. Tell me you don’t like it. It’s free. It’s always free, the first few times.'],
}

/** At the ending choices: what it says, and the pick it puts its paw on. */
export const CAT_SCENE: Partial<Record<'crane' | 'negative' | 'call' | 'confess', { line: string; paw: string[] }>> = {
  crane: { line: 'Hush now. Watch him. He’s about to tell you to get your book out. Not theirs. Yours.', paw: [] },
  negative: { line: 'It’s only paper, Walter. Paper burns so easily. And that chair has been kept warm for you for years. You’ve earned the rest.', paw: ['burn', 'chair'] },
  call: { line: 'Hang it up, Walter. Nobody on that line has ever once made you feel better. I have. Every night.', paw: ['hang'] },
  confess: { line: 'Put the pen down. Walk out into the morning. It’s a lovely morning, Walter. I saw to it myself.', paw: ['walk'] },
}

