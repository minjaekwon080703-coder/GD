// What each hero murmurs to themselves: in the room when you stand there doing nothing, and now and then in a street fight.
// DRAFT lines (Dec 11, 2026), from /mnt/project-files/darkroom/murmurs/Murmurs - DRAFT.docx. Each voice keeps its tic:
// Kessler jokes past it, Ray logs the time ("[time]" is the night's clock), Nora talks to Dewey and counts debts,
// John is street (sober or drunk), Pruitt talks like a court transcript.
// Tiers follow each hero's meter, low to high, the same order as the narration tables in code:
//   kessler: Guilt low, middle, high (high and worst share)   ray: Loyalty low, middle, high
//   nora: Undertow Shallow, Deep, Under                        john: Dry, Lit
//   pruitt: Fees Clean, Retained, Befriended

export type MurmurHero = 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt';
export interface Murmurs { idle: string[][]; late: string[]; fight: string[] }

export const MURMURS: Record<MurmurHero, Murmurs> = {
  kessler: {
    idle: [
      [
        'The red bulb hums. Somebody ought to fix that. Somebody won\'t.',
        'Coffee\'s cold. Coffee\'s always cold in here. It\'s a talent.',
        'Hat on the hook, coat on the chair. A man could almost look organized.',
        'Rain on the window. Nice of it to keep me company.',
        'Eight hours till six. Plenty of time to do nothing well.',
      ],
      [
        'Whole city\'s asleep on somebody\'s dime. Mine just snores louder.',
        'They\'ll hang a man at six and eat breakfast at seven. That\'s the city.',
        'Clean hands. Nobody in this town has clean hands. I just wash mine more.',
        'The Courier calls it justice. The Courier calls a lot of things.',
        'Every face on that board owes somebody. I\'m not special.',
      ],
      [
        'Good print, that one. Sharp. I always did good work.',
        'The trick\'s in the edges. Nobody ever looks at the edges.',
        'Let them come. I know which stair creaks.',
        'I liked that year. Everybody said my name right.',
        'Funny how quiet a city gets when you\'re what it\'s scared of.',
      ],
    ],
    late: [
      'Same drip in the sink. I could set my watch by it. I do.',
      'The phone\'s going to ring. I could pick it up first. I never do.',
    ],
    fight: ['Not the face. I\'m still using it.', 'Get up. Or don\'t. Saves me a form.', 'That\'s it. Hold still.'],
  },
  ray: {
    idle: [
      [
        '[time]. The lieutenant\'s house. The lieutenant\'s room.',
        '[time]. Nothing. Entered as nothing.',
        '[time]. Shaw. Just Shaw. It\'s shorter.',
        '[time]. I thought a log kept things still. It only keeps them.',
        '[time]. Mother\'s picture on the dresser. She\'s the only one in it not lying.',
      ],
      [
        '[time]. My father\'s coat is on the hook. It\'s wet. He said he\'d be home...',
        '[time]. The log says he was at the gate. The log says.',
        '[time]. I write his name and stop. I don\'t know what goes after it.',
        '[time]. Something in the \'46 file. I\'ll come back to it.',
        '[time]. The radio\'s off. I don\'t remember turning it off.',
      ],
      [
        '[time]. Pop\'s house. Nothing to report. I report it anyway.',
        '[time]. Badge on the dresser. Monday it goes back. Tonight it\'s still mine.',
        '[time]. Pop\'d tell me to sit down. I\'m standing.',
        '[time]. Kessler\'s out there somewhere. I\'ve got his whole night on paper.',
        '[time]. Shoes shined. Pop taught me that. A man\'s shoes are his record.',
      ],
    ],
    late: ['[time]. Again. Same entry. I don\'t cross it out.'],
    fight: ['[time]. Doesn\'t matter who.', '[time]. Don\'t think. Hit.', '[time]. Resisting an officer. Noted.'],
  },
  nora: {
    idle: [
      [
        'Out by three dollars again, Dewey. I\'ll find it. I always find it.',
        'Hail Mary, full of grace... I\'ve lost my place. Sorry, Dewey.',
        'You\'d hate this room. No window you could climb out of.',
        'Ink on my hand. Mother would have said something. You\'d have laughed.',
        'Seven candles in the chapel. One\'s yours. I paid for it, so it counts.',
      ],
      [
        'Column four doesn\'t add. It isn\'t meant to. Clever.',
        'Whitcomb owes. The club owes. The pier owes. Everybody owes, Dewey. You too.',
        'I\'m good at this. Nobody was meant to notice.',
        'A debt is only a promise with a date on it.',
        'The safe\'s heavier than Tuesday. I\'d like to know why.',
      ],
      [
        'You owe me a funeral, Dewey. I paid for the flowers.',
        'Write it down. Wait. Call it in. All at once.',
        'Every man in this city is a column. I haven\'t totalled them yet.',
        'Don\'t you dare be alive and cheap about it.',
        'Amen. Interest compounds.',
      ],
    ],
    late: ['Same three dollars. I could pay it myself. That\'s not the point, Dewey.'],
    fight: ['Forgive me.', 'That\'s one you owe.', 'Paid in full.'],
  },
  john: {
    idle: [
      [
        'I count the marks again. Same number. Don\'t help.',
        'Drain in the floor. I know every crack in it. Ain\'t proud of that.',
        'Hands are shakin\'. Could be the cold. Ain\'t the cold.',
        'Nobody\'s gonna believe me. I ain\'t sure I do.',
        '[tall]. I seen him. I know I seen him.',
      ],
      [
        'Bricks! Good bricks! Honest bricks! Better\'n most people!',
        'Sarge! SARGE! ...He ain\'t comin\'. His loss. I was gonna sing.',
        'One more mark on that wall and I\'m callin\' it a calendar.',
        'I could take the whole precinct. Two at a time. Left-handed.',
        'If this flask was full I\'d be a genius. I\'m close.',
      ],
    ],
    late: ['Mark four. Or five. The wall knows. I don\'t.'],
    fight: ['Sorry, mister. Sorry.', 'Hold still, I\'m aimin\'!'],
  },
  pruitt: {
    idle: [
      [
        'Let the record show the counsel is waiting. Again.',
        'Three years. They\'ll carve it on the stone: Three-Years Pruitt. Overruled.',
        'The coffee in this building is a crime. Nobody\'s prosecuted it.',
        'The witness clears his throat. The witness is me. No further questions.',
        'You\'ve read this transcript forty times, Harold. Read it forty-one.',
      ],
      [
        'The client is comfortable. Counsel is comfortable. Let the record reflect comfort.',
        'Nice envelope. Good paper. A man could get used to good paper.',
        'Objection. ...To what, Harold? Withdrawn.',
        'The Deacon pays on time. That\'s more than the law ever did.',
        'I don\'t ask where it comes from. I\'m not paid to ask.',
      ],
      [
        'Who pays the bills of a man nobody visits? Let the record ask.',
        'Same postmark. Same hand. Same friend I\'ve never met.',
        'Crane told me a name. I write: a party. I underline it. Twice.',
        'Follow the money, Harold. It always walks home eventually.',
        'The witness hesitates. So does counsel. Strike that.',
      ],
    ],
    late: ['Same glass. Same frost on it. He\'s right there, and I\'m out here.'],
    fight: ['Objection!', 'Sustained.', 'Let the record show: he swung first.'],
  },
};

/** How often (picked Dec 11: "chattier"). Seconds of doing nothing in the room before the first murmur, then the gap
 *  between murmurs; in street fights, the chance a fight gets one line, from this turn on. */
// Playtest round 2: murmurs come sooner and more often, and now and then nudge at the room's next unsolved riddle.
export const MURMUR = { firstIdle: 7, gapMin: 14, gapMax: 24, fightChance: 0.7, fightFromTurn: 2, hintChance: 0.35 } as const;

/** Nudges toward each hero's room riddles, keyed by the riddle that is next to solve. Each is a nudge, never the answer. */
export const RIDDLE_HINTS: Record<string, string[]> = {
  crossword: ['That crossword on the shelf. One word left. Four letters, falls on this town every night.', 'Weather word, four letters. I could do it in my sleep. I am, mostly.'],
  safe: ['The safe wants numbers. The phone on the desk has letters on its dial. Funny, that.', 'Spell a word on a telephone and you get a number. Old cop trick.'],
  cabinet: ['Four frames in the cabinet, four clocks. Put them in the order the night goes.', 'Ten-twenty, then later, then later still. The cabinet likes things in order.'],
  floor: ['That board by the cabinet creaks different. Hollow.', 'A loose board is a man\'s best safe. Pry it up and see who agrees.'],
  photo: ['The class photo. Only the ones still on the force count. Ranked, top down.', 'Cap numbers. Lieutenant first. [time]. The locker has four wheels.'],
  radio: ['Mother\'s recipe card. That margin number was never an oven temperature.', 'Pound cake at a number that would burn the house down. Try it on the dial.'],
  typewriter: ['The ribbon reads backwards. Something in this room reads things the right way round.', 'Hold it to the shaving mirror. [time].'],
  hatch: ['Pop says there\'s nothing in the closet but coats. Pop says a lot of things.', 'That pole with the hook. The closet ceiling.'],
  hymns: ['Sunday\'s hymns on the board, Dewey. Read the first lines. Just the first letters.', 'Four hymns, four letters. The cash box only wants a word.'],
  adder: ['The adding machine tape. Turn it over, Dewey. Numbers make words upside down.', 'Old trick on a calculator: flip it and it spells. Who does it spell?'],
  window: ['The votives burn in a pattern. Row, then column. That\'s a page number.', 'Three candles lit on the rack. Read where they sit, Dewey, and open the ledger there.'],
  ledger: ['The red ledger. Three doors open, it\'s the last one left.', 'You were never allowed to open it. Nobody\'s here to stop you now.'],
  tally: ['The wall. Somebody else\'s scratches in with mine. One of them has an arrow.', 'Third from the drain. Says so right there, if you look past my marks.'],
  brick: ['The crossword behind the brick. Read down the side. First letters.', 'Where a drunk sleeps it off. Five letters. I\'d know.'],
  envelope: ['The property box goes by year. Which year was I first in here?', 'Envelopes by year. The year it all went sideways.'],
  drain: ['Four bolts on the drain. The spoon\'s bent just right for them.', 'Something under the grate. Always is, in a place like this.'],
  book: ['The record will show I signed in every Thursday. Three I missed. Those dates are the numbers.', 'The sign-in book. Look for the gaps, not the signatures.'],
  glass: ['The frosted glass. A number, written backwards on the far side. Read it in something that shines.', 'Let the record reflect: the case has a shine on it.'],
  transcript: ['The 1946 transcript. The page the glass gave me. Turn to it.', 'Two hundred and something. Counsel will turn to the page.'],
  lining: ['The cigarette case. The lining sits wrong. Something folded behind it.', 'The friend\'s envelope came in a case. Cases have linings.'],
};
