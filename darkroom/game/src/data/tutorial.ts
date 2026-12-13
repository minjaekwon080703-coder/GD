// The murmur tutorial (Dec 13, 2026, picked b): the first time each essential comes up, the hero murmurs it big
// and waits for a click. Once per save (kept in run.taught); the NOTEBOOK keeps every line said (WHAT I KNOW).
// DRAFT lines in Kessler's voice; the other heroes hear the same rules in plainer words (no names).
import { LADDER, TONIGHT } from './rules';

export interface TutorLine { key: string; line: string; plain: string }
export const TUTOR: TutorLine[] = [
  { key: 'clock', line: 'Ten o’clock. Eight hours to six. Every stop eats minutes, every fight eats more, and at six it all goes back to the start.', plain: 'Ten to six: eight hours. Stops and fights cost minutes. At six the night starts over.' },
  { key: 'goal', line: 'That line on the map is the case. Motive, means, opportunity: whichever one’s thinnest, that’s tonight’s work.', plain: 'The line on the map names the weakest of motive, means and opportunity, and where to get it.' },
  { key: 'talk', line: 'One sit-down a night. If they walk on me, that was still my one. Pick the chair before you sit in it.', plain: 'One interrogation a night. A failed one still uses it.' },
  { key: 'heat', line: 'Heat. Every fight I pick, somebody notices. Too much and the cops come looking, and everything costs more.', plain: 'Heat rises with fights you pick. High Heat brings ambushes and higher prices.' },
  { key: 'memory', line: 'Caught a lie. I’ll remember that one. Next loop it comes back to the table with me.', plain: 'A caught lie becomes a memory card. It comes back to that suspect’s table on later loops.' },
  { key: 'lead', line: 'A lead, not the goods. He needs a few nights to sweat. The case board knows which night.', plain: 'A lead, not a clue. Break the same suspect again on the loop the case board names.' },
  { key: 'loose', line: 'Scrap of paper from some tough’s pocket. It goes on the case board with the other loose ends.', plain: 'Stray clues from street fights are pinned to the case board as loose ends.' },
  { key: 'crane', line: '3:15. Crane dies at 3:15, every night, wherever I am.', plain: 'Crane dies at 3:15 every night.' },
  { key: 'boss', line: 'Missed my shot. One go at the big ones a night. Tomorrow, then.', plain: 'One try at a boss fight a night.' },
  { key: 'keep', line: 'Six o’clock. Everything goes. I get to keep one card, if I pick it now.', plain: 'At dawn you keep one card, up to three in all.' },
  ...LADDER.map((l): TutorLine => ({ key: `rule-${l.rule.id}`, line: `${l.rule.name}. ${l.rule.text} That’s how it goes from here on.`, plain: `${l.rule.name}: ${l.rule.text}` })),
  { key: 'tonight', line: 'Every night’s got its own trouble now. The card on the map says what it is tonight.', plain: 'From loop 5 a new card each night changes the rules. It is on the map.' },
];
export const TUTOR_LINE: Record<string, TutorLine> = Object.fromEntries(TUTOR.map((t) => [t.key, t]));
/** The tonight cards are taught by the one 'tonight' line, then shown on the map. */
export const TONIGHT_IDS = TONIGHT.map((r) => r.id);
