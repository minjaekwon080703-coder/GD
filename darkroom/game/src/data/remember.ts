// People remember failure (Gameplay.md, from Hades). Only Kessler truly remembers: when an earlier loop
// went badly with someone, his opening line changes the next time he meets them. From loop 5, the ones who
// beat him before sense something too, a deja vu they can't place. They never say "loop".
// Lines written December 10, 2026 (the writing thread), to Writing.md's rules: Kessler clipped and present
// tense; the suspects polished, the street crews and most nobodies street. Keys: suspects and the Choirboy by
// name, street crews as 'enc:<encounter>', the five nobodies as 'nobody-1'..'nobody-5' (drunk, dock gang, beat
// cop, sailor, cab driver), then 'nobody', then 'any'.

/** How an earlier loop went wrong with someone. */
export type Failure = 'beat' | 'walked' | 'away';

/** Kessler's opener, by who and by how it went last time. 'any' covers everyone without their own line. */
export const KESSLER_OPENER: Record<string, Partial<Record<Failure, string>>> = {
  moreau: {
    walked: 'Moreau again. Last time his lawyer walked him out past me. Not tonight.',
    beat: 'Moreau. Last time he ran me in circles with a story I ought to know by heart.',
  },
  vivian: {
    walked: 'Vivian Lark. Last time she waited for me to say it. I didn’t, and she left.',
    beat: 'Vivian. Last time she left me holding the check and nothing else.',
  },
  whitcomb: {
    walked: 'Whitcomb. Last time he smiled all the way out the door. Tonight I stand in it.',
    beat: 'Whitcomb. Last time I walked away with less than I brought.',
  },
  deacon: {
    walked: 'The Deacon. Last time he blessed me and his boys showed me out. I’ll take the blessing. Not the door.',
    beat: 'The Deacon. Last time he prayed for me while I bled on his carpet. He can save his breath.',
  },
  nobody: {
    away: 'This one ran on me last time. Left, toward the water. I’ll be standing there.',
    beat: 'This one put me on the boards last time. A nobody. That’s the part I can’t forget.',
  },
  choirboy: {
    beat: 'The Choirboy. Last time he put me down and apologized for it. I’d rather he hadn’t.',
  },
  'enc:dock-thug': { beat: 'Same pier, same ape. Last time he had me spitting splinters.' },
  'enc:hired-muscle': { beat: 'Him. Last time he folded me up like a road map.' },
  'enc:pickpocket': {
    away: 'The dip. Last time he walked off with my roll and said thank you.',
    beat: 'The dip. Last time he made a fool of me with two fingers.',
  },
  'enc:knife-man': { beat: 'The knife. Last time he opened me up like the morning mail.' },
  'enc:crooked-cop': { beat: 'Him. Last time he wrote me up and walked me off his beat. Brother officer.' },
  'enc:corner-boys': { beat: 'The corner boys. Last time a pack of kids put me in the gutter. That stays between us.' },
  'enc:cop-and-thug': { beat: 'The cop and his ape. Last time they took turns. Tonight they can wait theirs.' },
  'enc:deacons-men': { beat: 'The Deacon’s men. Last time they were polite the whole time they worked me over.' },
  any: {
    beat: 'I know how this goes. Last time it went bad right here.',
    walked: 'Last time this one walked. Not tonight.',
    away: 'Last time this one got away from me.',
  },
};

/** What the ones who beat him say from loop 5: a deja vu they can't place. */
export const DEJA_VU: Record<string, string> = {
  moreau: 'Mr. Kessler. Have we… no. Forgive me. I’m not sleeping well.',
  vivian: 'Do sit, Inspector. I feel I’ve poured you this drink before.',
  whitcomb: 'Have we done this, Mr. Kessler? I keep knowing what you’ll ask.',
  deacon: 'Strange. I have prayed over your face before, and I cannot think when.',
  choirboy: 'You. I know your right hand. I do not know from where.',
  'nobody-1': 'Do I owe you money, pal? You got a face like I owe you money.',
  'nobody-2': 'I seen you before, ain’t I? Down the pier. Nah. Forget it.',
  'nobody-3': 'Inspector. Funny. Feels like I been through this with you already.',
  'nobody-4': 'I know you from some port. Can’t name it. I never been here before tonight.',
  'nobody-5': 'Where to, mister? No. I already drove you someplace. Didn’t I?',
  nobody: 'You again? No. Who are you?',
  'enc:dock-thug': 'I swear I already sunk you once, mac.',
  'enc:hired-muscle': 'Had a dream about you. You lost.',
  'enc:pickpocket': 'Funny. Your wallet feels familiar.',
  'enc:knife-man': 'I know right where to cut you. Don’t ask me how.',
  'enc:crooked-cop': 'I wrote you up already. I’d swear to it.',
  'enc:corner-boys': 'Hey, it’s the old-timer again! Again? Since when again?',
  'enc:cop-and-thug': 'Didn’t we put you in the gutter already, shamus?',
  'enc:deacons-men': 'Evening again, Mr. Kessler. Again. I don’t know why I said that.',
  any: 'Have we done this before?',
};

export const DEJA_VU_LOOP = 5;

/** Shaw speaks openly (Gameplay.md): he truly remembers, so his opener names past nights outright and grows surer
 * each time he comes for you. Index 0 is his second night, then the third, and so on (the last repeats).
 * Written December 10, 2026 to Writing.md's Shaw: an educated cop with the street in his mouth, calls him Walt. */
export const SHAW_REMEMBERS: string[] = [
  'Walt. I had a dream about you last night. You came down this same street. Funny, huh?',
  'You always come down this street. You know that? Always this street, always this hour.',
  'I know what you’re gonna say, Walt. I knew it before you got out of the rain.',
  'This is the part where you tell me to get out of the way. Go ahead. I know the next line too.',
  'How many times is this? I’ve stopped counting, and you never started. That’s the difference between us.',
  'I could do this one with my eyes shut, Walt. Some nights I think I have.',
];
/** Kessler's opener at the scene when Crane died on his watch last time (the nobody, 3:15). */
export const CRANE_DIED: string = 'The pier. Last time I got here and the old man was already in the water. Not twice.';
