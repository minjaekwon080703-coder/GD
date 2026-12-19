// The murmur tutorial (Dec 13, 2026, picked b): the first time each essential comes up, the hero murmurs it big
// and waits for a click. Once per save (kept in run.taught); the NOTEBOOK keeps every line said (WHAT I KNOW).
// DRAFT lines in Kessler's voice; the other heroes hear the same rules in plainer words (no names).
import { LADDER } from './rules';

export interface TutorLine { key: string; line: string; plain: string }
export const TUTOR: TutorLine[] = [
  { key: 'clock', line: 'Ten o’clock. Eight hours to six. Every stop eats minutes, every fight eats more, and at six it all goes back to the start.', plain: 'Ten to six: eight hours. Stops and fights cost minutes. At six the night starts over.' },
  { key: 'goal', line: 'The case board on the wall says what the case needs. Motive, means, opportunity: whichever one’s thinnest, that’s tonight’s work.', plain: 'THE CASE note on the case board (on the wall) names the weakest of motive, means and opportunity, and where to get it.' },
  { key: 'lens', line: 'Print’s too small for these eyes? Hold Z. The glass comes up under my hand, big, for as long as I hold it.', plain: 'Hold Z to bring up the magnifying glass. Let go and it is gone.' },
  { key: 'talk', line: 'One sit-down a night. If they walk on me, that was still my one. Pick the chair before you sit in it.', plain: 'One interrogation a night. A failed one still uses it.' },
  { key: 'heat', line: 'Heat. Every fight I pick, somebody notices. Too much and the cops come looking, and everything costs more.', plain: 'Heat rises with fights you pick. High Heat brings ambushes and higher prices.' },
  { key: 'memory', line: 'Caught a lie. I’ll remember that one. Next loop it comes back to the table with me.', plain: 'A caught lie becomes a memory card. It comes back to that suspect’s table on later loops.' },
  { key: 'lead', line: 'A lead, not the goods. He needs a few nights to sweat. The case board knows which night.', plain: 'A lead, not a clue. Break the same suspect again on the loop the case board names.' },
  { key: 'loose', line: 'Scrap of paper from some tough’s pocket. It goes on the case board with the other loose ends.', plain: 'Stray clues from street fights are pinned to the case board as loose ends.' },
  { key: 'crane', line: '3:15. Crane dies at 3:15, every night, wherever I am.', plain: 'Crane dies at 3:15 every night.' },
  { key: 'boss', line: 'Missed my shot. One go at the big ones a night. Tomorrow, then.', plain: 'One try at a boss fight a night.' },
  { key: 'keep', line: 'Six o’clock. Everything goes. I get to keep one card, if I pick it now.', plain: 'At dawn you keep one card, up to three in all.' },
  ...LADDER.map((l): TutorLine => ({ key: `rule-${l.rule.id}`, line: `${l.rule.name}. ${l.rule.text} That’s how it goes from here on.`, plain: `${l.rule.name}: ${l.rule.text}` })),
  // Kessler's office comes alive (Dec 19, data/life.ts): one of these a loop, the first time it is there.
  { key: 'room-marks', line: 'Somebody scratched a mark in the door frame. My knife. The room keeps what the night forgets.', plain: 'The office keeps a mark of each night: a scratch on the door frame, and something left behind.' },
  { key: 'room-bench', line: 'The enlarger’s warm. One kept card under it before I go, and I pull the print when it looks right. Too soon, too late, it’s spoiled till tomorrow.', plain: 'At the enlarger, print one kept card before the first step. Pull it out of the tray when it looks right to sharpen it for good.' },
  { key: 'room-scrap', line: 'A number in pencil, torn off something. The middle drawer of my filing cabinet has a lock like that. Three numbers. The streets have the rest.', plain: 'Scraps from street fights each show one number of the lock on the filing cabinet’s middle drawer.' },
  { key: 'room-door', line: 'There’s a crack in the wall by the door that wasn’t there last night. The cat’s sitting in it, watching me.', plain: 'Some nights a crack opens by the office door. The cat inside offers a deal.' },
  { key: 'tonight', line: 'Every night’s got its own trouble now. The red card on the case board says what it is tonight.', plain: 'From loop 5 a new card each night changes the rules. It is pinned on the case board.' },
];
export const TUTOR_LINE: Record<string, TutorLine> = Object.fromEntries(TUTOR.map((t) => [t.key, t]));
