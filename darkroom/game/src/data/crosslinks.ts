// One world, five games: small hints that Kessler, Ray, Nora, John and Pruitt share the same night.
// Nobody is named, nothing changes play, and none of it shows on the first loop. All lines are DRAFT
// (/mnt/project-files/darkroom/crosslinks/Cross-links - DRAFT.docx).
import type { Hero } from '../engine/types';
import type { StopKind } from './night';

/** A. Passing figures: what each hero sees of the others, by stop. In Ray's lines {t} is the clock time. */
export const GLIMPSE: Record<Hero, Partial<Record<Hero, Partial<Record<StopKind, string>>>>> = {
  kessler: {
    ray: {
      diner: 'A kid in a grey suit two sizes too big sits at the counter. He writes the time down when I come in. Somebody taught him that.',
      pub: 'A kid in his father’s suit asks the barman something and writes the answer down. Cops’ kids do that. So do cops.',
    },
    nora: {
      chapel: 'A woman in black lace at the candle rack, counting. She counts them twice and puts a coin in for the difference.',
      pawn: 'A woman in a lace scarf asks the broker about a man’s good coat. He says it went into the bay with the man.',
    },
    john: {
      pub: 'A man in a flat cap at the end of the bar, face down in his collar. He watches me pay for a rye I don’t drink. Everybody’s a critic.',
      waterfront: 'A man in a flat cap asleep on a bench by the pier. He sleeps like somebody’s going to wake him.',
    },
    pruitt: {
      waterfront: 'A heavy man in a three-piece suit on Coyle’s pier, hat in his hand, briefcase on his knees. Nobody wears a watch chain to the docks.',
      doctor: 'A fat man in pinstripes buys aspirin in the doctor’s back room. He asks for the big tin.',
    },
  },
  ray: {
    nora: {
      chapel: '{t}. Chapel. Woman in black, lace scarf, ink on her right hand. Counting candles, not praying. I write it down. I don’t know why.',
      pawn: '{t}. Pawn shop. Woman in a lace scarf asking after a man’s good coat. Broker says it went into the bay with him.',
    },
    john: {
      pub: '{t}. Pub. Male, forty, flat cap, end of the bar. Matches the pickup order on the police band. I don’t write him down.',
      waterfront: '{t}. Waterfront. Man in a flat cap asleep on a bench. I don’t wake him. Pop always said a bench is a man’s own business.',
    },
    pruitt: {
      hotel: '{t}. Hotel bar. Heavy man, pinstripes, watch chain, hat in his hand. Lawyer. You can tell a lawyer by how he holds a hat.',
      doctor: '{t}. Doctor’s. A fat man in a good suit buys aspirin and asks for a receipt.',
    },
  },
  nora: {
    ray: {
      diner: 'A boy in a grey suit too big for him, writing the time on a napkin. You wore Father’s coat like that once, Dewey. Before you could afford your own.',
      chapel: 'A young man in grey stands at the back of the chapel like he’s on duty. He doesn’t light a candle. He owes one, by the look of him.',
    },
    john: {
      pub: 'A man in a flat cap at the end of the bar, a tab as long as my arm. I know the type, Dewey. I keep their pages.',
      waterfront: 'A man asleep on a bench by the water in a flat cap. The bay’s been patient with him so far.',
    },
    pruitt: {
      waterfront: 'A heavy man in pinstripes on Coyle’s pier, hat in his hand. I’ve written his name a hundred times, Dewey. I’ve never once seen his face.',
      doctor: 'A man in a three-piece suit buying aspirin by the tin. Some men pay their debts in headaches.',
    },
  },
  john: {
    ray: {
      pub: 'Some kid in his old man’s suit asking the barman questions and writing it all down. Cop, or wants to be. I keep my cap down.',
      diner: 'Kid in a big grey suit at the counter. Writes down what time I come in. Ain’t nobody ever wrote that down before.',
    },
    nora: {
      chapel: 'Lady in black lace counting candles like they owe her money. I don’t light one. I ain’t good for it.',
      pawn: 'Lady in a lace scarf at the counter, asking after a drowned man’s coat. Broker shakes his head. I know that shake.',
    },
    pruitt: {
      waterfront: 'Fat fella in a fancy suit on the pier, holding his hat like it’s a funeral. Lawyer. Only lawyers look that sorry in a good suit.',
      doctor: 'Fella in pinstripes buying aspirin by the tin. Gets his headaches the honest way, I guess.',
    },
  },
  pruitt: {
    ray: {
      hotel: 'A young man in a borrowed grey suit at the hotel bar, taking notes on everyone. Police. Or worse, a law student.',
      diner: 'A boy in a grey suit at the counter writes down the time I come in. I have been entered into a record. It happens to the best of us.',
    },
    nora: {
      chapel: 'A woman in black lace at the candle rack, counting. Ink on her hand. A bookkeeper. Every church has one, and every bookkeeper knows more than the priest.',
      pawn: 'A woman in a lace scarf asks the broker about a coat. He says no in the tone they teach at law school.',
    },
    john: {
      pub: 'A man in a flat cap at the end of the bar, writing on a napkin like it’s evidence. I’d object, but I’m off the clock.',
      jazz: 'A man in a flat cap by the door with a flask in his lap. I know a witness when I see one. I walk on. They teach that at law school too.',
    },
  },
};

/** B. Things in pockets: another hero's card, found after a won street fight. Never your own. */
export const POCKET: Record<Hero, string> = {
  ray: 'In his coat, a typed index card: “11:40. Diner. Subject not present.” Something in pencil on the back, rubbed out.',
  nora: 'In his pockets, a holy card of St. Nicholas, patron of sailors. On the back, in pencil, a sum that comes out three dollars short.',
  john: 'In his pockets, a bar napkin. Somebody’s scrawled on it: “the tall one. 2:20. TELL HIM.” The ink’s run.',
  pruitt: 'In his pockets, a torn page of court transcript. “Q. And where were you at a quarter past three? A.” The rest is torn off.',
  kessler: 'In his pockets, a print of a lamp on the hill street. Nobody under it. Somebody has cut a man out with a razor.',
};
export const POCKET_ODDS = 0.25;

/** C. Names on paper: one line in each room at the dawn that starts loop 3. The five make a ring. */
export const PAPER: Record<Hero, string> = {
  kessler: 'On the desk, a bill: “H. Pruitt, attorney. Appeal no. 4, disbursements, $11.40.” Three years and I’ve never met the man. I pay it anyway.',
  ray: 'Mother’s radio, police band: “All cars, waterfront. Pickup order: male, forty, flat cap. Lieutenant’s say-so.” Pop’s say-so. I turn it down.',
  nora: 'The ledger, page forty: “Retainer. H. Pruitt, attorney, re: A. Crane. Monthly.” Three years, Dewey, and that man has never once been called.',
  john: 'Sarge reads the blotter to nobody: “Malone, D. Pulled out of the bay. Identified by the sister.” He turns the page.',
  pruitt: 'The visitors’ book at the gate. One line above mine, in block capitals: “R. DOYLE, PRECINCT. RE: ABRAMS. PURPOSE:” He left it blank.',
};
export const PAPER_LOOP = 3;
export const LINKS_FROM_LOOP = 2;

const ORDER: Hero[] = ['ray', 'nora', 'john', 'pruitt', 'kessler'];

/** Who passes through tonight, seen by `hero` on loop `loop` (rotates by loop). Undefined on loop 1. */
export function glimpseWho(hero: Hero, loop: number): Hero | undefined {
  if (loop < LINKS_FROM_LOOP) return undefined;
  const others = Object.keys(GLIMPSE[hero]) as Hero[];
  return others.length ? others[(loop - LINKS_FROM_LOOP) % others.length] : undefined;
}

/** The next pocket find for `hero`, skipping ones already shown this run; undefined once all have shown. */
export function nextPocket(hero: Hero, shown: readonly Hero[]): Hero | undefined {
  return ORDER.find((h) => h !== hero && !shown.includes(h));
}

/** A steady 0..1 roll from a string, so these lines never move the night's random numbers. */
export function steadyRoll(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296;
}

/** D. Ending glimpses: one more frame in each true ending, just before the governor's call, with another hero
 *  in the background. `at` is the ending backdrop. */
export const ENDING_GLIMPSE: Record<string, { at: 'precinct' | 'downtown' | 'courier'; line: string }> = {
  confession: { at: 'precinct', line: 'Down the hall, in the tank, a man in a flat cap is sitting up on the bench. Awake. Like he’s been waiting for somebody, and it was me.' },
  'two-names': { at: 'downtown', line: '5:35. A heavy man in pinstripes goes by on the far side of the street with his hat in his hand, toward the prison road. He’s walking fast for a fat man.' },
  'he-walks-in': { at: 'precinct', line: 'At the typewriter behind the desk, a boy in a grey suit too big for him types every word and never looks up. You’d have liked him, Dewey. He writes everything down.' },
  'the-last-note': { at: 'precinct', line: 'Down the hall, a lady in black lace comes up to the desk with a fella in a good coat. He holds the door for her. Looks like he never did that before.' },
  'the-friends-name': { at: 'courier', line: 'Across from the Courier, a man in a flat cap is asleep on a bench with a napkin in his fist. I don’t wake him. Whatever he wrote, it’s been delivered.' },
};
