// Random events (Dec 22, 2026, the person: "i really like their random event system"): Kessler's since Dec 22, all five heroes'
// since Dec 23 (the shared ones in each hero's own words, plus two personal ones each: OWN_EVENTS). A question mark
// pin on the map; one photograph, a few typed lines, and two or three choices that show their cost and gain first.
// Lines and numbers are DRAFT. The rules that run these are in engine/night.ts (takeEvent). The plan is project files
// darkroom/random-events/.
import type { Hero } from '../engine/types';

/** A choice where you point at cards of your deck: how many, and what happens to them. */
export type EventPick = { what: 'remove' | 'upgrade' | 'copy' | 'trade'; count: number };

export interface EventChoice {
  label: string;
  /** What it costs and gives, in plain words, shown before you pick. */
  text: string;
  cost?: number;
  /** Minutes, when it is not EVENTS.minutes. */
  minutes?: number;
  /** Dirty: this much hidden Guilt. Nobody else has Guilt: it goes on their own meter instead (DIRTY_COST). */
  dirty?: number;
  cash?: number;
  /** Heat, on the 0-10 scale the rest of the rules use (halved for Kessler by addHeat). */
  heat?: number;
  /** Heat drops to 0. */
  cool?: boolean;
  wound?: boolean;
  /** How many Wounds come off. */
  heal?: number;
  flip?: number;
  pick?: EventPick;
  /** The reward screen: 1 of 3 of this paper ('any' rolls the street odds), already upgraded if up. */
  offer?: { paper: 'any' | 'newsprint' | 'photo'; up?: boolean };
  /** One card straight into the deck: a random one on this paper, or this card. */
  gain?: 'photo' | 'silver' | { id: string };
  /** One random clean card is lost. */
  ruin?: boolean;
  items?: string[];
  /** +1 Nerve on turn 1 of this many fights. */
  nerve?: number;
  /** This many walks take no time. */
  rides?: number;
  /** Somebody is waiting on the next walk. */
  jumped?: boolean;
  /** A coin toss: this chance of the cash. */
  bet?: { odds: number; cash: number };
  /** A street fight, and what winning adds. */
  fight?: { encounter: string; cash?: number; photo?: boolean };
  relic?: boolean;
  /** The other heroes' meters: Ray's Loyalty, Nora's Undertow, John's Drink, Pruitt's two Fees columns. */
  loyalty?: number; undertow?: number; drink?: number; deacon?: number; friend?: number;
  /** Only when he remembers this one from an earlier loop. */
  again?: boolean;
  /** Only the first time, not when it came back. */
  first?: boolean;
  /** What happened, typed after the choice. */
  done: string;
}

export interface EventDef {
  id: string; name: string; text: string;
  /** Typed instead of `text` when it comes back on a later loop. */
  back?: string;
  /** Lowest Guilt tier it shows up at (0 low to 3 worst). */
  guilt?: number;
  /** One hero's own. */
  only?: Hero;
  /** Shared, but not with these. */
  not?: readonly Hero[];
  /** Another hero's words for it: the text, and per choice (by its label) whatever is different. */
  by?: Partial<Record<Hero, { text?: string; back?: string; choices?: Record<string, Partial<EventChoice>> }>>;
  choices: EventChoice[];
}

export const EVENTS = {
  on: true,
  fromRow: 3, // the guided start of loop 1 is rows 1 and 2
  share: 0.2, // of the ordinary face-down stops: about 2 met a night (1.1 to 1.6 walking at random, 3 to 4 if you go after every one)
  minutes: 5,
  relicCash: 30, // what an exhibit choice pays instead once he has found every ordinary exhibit
};

/** What a Dirty choice costs somebody who has no Guilt, for each point of it. John's is always one drink. */
export const DIRTY_COST = { ray: 3, nora: 2, john: 1, pruitt: 2 } as const;

const NOT_THEIRS: readonly Hero[] = ['ray', 'nora', 'john', 'pruitt'];
export const EVENT_LIST: EventDef[] = [
  { id: 'hearse', name: 'The hearse', text: 'A hearse with its hood up. The driver smokes on the running board. “He ain’t in a hurry, mister. I am.”', by: {
    ray: { choices: { 'WALK ON': { done: 'I stand up straight till it’s behind me. Pop taught me that before he taught me to drive.' } } },
    nora: { text: 'A hearse with its hood up. The driver smokes on the running board. “He ain’t in a hurry, miss. I am.”', choices: { 'WALK ON': { done: 'I cross myself. For which of them, I couldn’t say, Dewey.' } } },
    john: { choices: { 'WALK ON': { done: 'I take my cap off. I look in the back window first. It isn’t me.' } } },
    pruitt: { choices: { 'WALK ON': { done: 'I give the driver my card. He says the other fella already has a lawyer.' } } },
  }, choices: [
    { label: 'HELP HIM PUSH', text: 'Take one card out of your deck.', minutes: 15, pick: { what: 'remove', count: 1 }, done: 'It catches at the bottom of the hill. I leave something in the back with him.' },
    { label: 'GO THROUGH HIS POCKETS', text: '+$25.', cash: 25, dirty: 2, done: 'He has twenty-five dollars and no use for it. The driver looks at the engine the whole time.' },
    { label: 'WALK ON', text: 'Nothing happens.', done: 'I tip my hat. To which of them, I couldn’t say.' },
  ] },
  { id: 'shells', name: 'The shell game', text: 'Three walnut shells on a crate. One pea. The kid’s hands never stop. “Everybody wins, pal. Eventually.”',
    back: 'The same crate, the same three shells. The kid’s hands never stop. They stop in the same place every night.', by: { nora: { text: 'Three walnut shells on a crate. One pea. The kid’s hands never stop. “Everybody wins, miss. Eventually.”' } }, choices: [
      { label: 'POINT AT THE LEFT ONE', text: 'You remember. +$15, no bet.', cash: 15, again: true, done: 'Left. His mouth opens and nothing comes out. He pays.' },
      { label: 'BET', text: 'Half the time, you get $15 back.', cost: 5, bet: { odds: 0.5, cash: 15 }, done: '' },
      { label: 'TURN THE CRATE OVER', text: 'A street fight. +$15 more if you win.', fight: { encounter: 'card-sharp', cash: 15 }, done: 'There was never a pea. His partner steps out of the doorway.' },
    ] },
  { id: 'wallet', name: 'The wallet', text: 'A wallet in the gutter, still warm. Thirty dollars and a card with an address two streets up.', choices: [
    { label: 'KEEP IT', text: '+$30.', cash: 30, dirty: 2, done: 'I drop the card down a drain. It takes a while to land.' },
    { label: 'TAKE IT BACK', text: 'He opens his desk: pick 1 of 3 cards.', minutes: 10, offer: { paper: 'any' }, done: 'He counts it in front of me. Then he looks ashamed, and opens a drawer.' },
  ] },
  { id: 'photographer', name: 'The street photographer', text: 'A flashbulb goes off in my face. “Souvenir, mister? You’ll want to remember tonight.” He has no idea.', by: { nora: { text: 'A flashbulb goes off in my face. “Souvenir, miss? You’ll want to remember tonight.” He has no idea.' }, john: { text: 'A flashbulb goes off in my face. “Souvenir, mister? You’ll want to remember tonight.” I would. I’d like that a lot.' } }, choices: [
    { label: 'PAY HIM', text: 'Copy one card in your deck.', cost: 5, pick: { what: 'copy', count: 1 }, done: 'Two prints, same negative. He waves them dry.' },
    { label: 'TAKE THE CAMERA', text: 'A photo card joins your deck.', dirty: 2, gain: 'photo', done: 'He holds on longer than I expect. There’s a picture still in it.' },
    { label: 'KEEP WALKING', text: 'Nothing happens.', done: 'The spots in front of me take a block to fade.' },
  ] },
  { id: 'doctors-bag', name: 'The doctor’s bag', text: 'A black bag on the back seat of an empty cab. Initials on the clasp. Somebody is missing it by now.', by: { john: { choices: { 'TAKE IT TO THE HOSPITAL': { text: 'Heat goes down by 4.', done: 'The desk nurse asks my name. John Doe, I say. She writes it down like it’s a good one.' } } } }, choices: [
    { label: 'USE IT', text: 'All your Wounds are gone.', heal: 99, done: 'Iodine, gauze, a needle. I’ve had worse from men with diplomas.' },
    { label: 'SELL IT', text: '+$20.', cash: 20, done: 'A man on the corner gives me twenty and doesn’t ask to see inside.' },
    { label: 'TAKE IT TO THE HOSPITAL', text: 'Heat goes down by 2.', minutes: 10, heat: -4, done: 'The desk nurse writes down my name and what I did. It’ll reach the right people.' },
  ] },
  { id: 'burning-car', name: 'The burning car', text: 'A sedan wrapped round a lamp post, burning quietly. The man inside is not being quiet.',
    back: 'The corner is empty. No sedan, no fire. Not for a few minutes yet.', by: { john: { choices: { 'OPEN THE TRUNK': { text: 'A photo card joins your deck. Heat +2.' } } } }, choices: [
      { label: 'WAIT AT THE CORNER', text: 'Stop the car before it turns. [RELIC], and no Wound.', minutes: 15, relic: true, again: true, done: 'I step off the curb with my hand up. He brakes, swears, and then sees the oil on the road.' },
      { label: 'PULL HIM OUT', text: 'You take a Wound. [RELIC].', wound: true, relic: true, done: 'My sleeve goes up before he’s clear. He won’t let go of my hand.' },
      { label: 'OPEN THE TRUNK', text: 'A photo card joins your deck. Heat +1.', gain: 'photo', heat: 2, done: 'He stops shouting before I get it open. Somebody across the street is watching me, not the car.' },
    ] },
  { id: 'wedding', name: 'The wedding party', text: 'A wedding falls out of the hotel onto the sidewalk. Rice, a trumpet. Somebody’s aunt has my arm.', choices: [
    { label: 'DANCE', text: '+1 Nerve on turn 1 of your next 3 fights.', minutes: 15, nerve: 3, done: 'She leads. For the length of one song nobody is dead.' },
    { label: 'LIFT AN ENVELOPE', text: '+$30.', cash: 30, dirty: 2, done: 'To the happy couple. It doesn’t say which one.' },
    { label: 'SLIP THROUGH', text: 'Nothing happens.', done: 'I pick rice out of my collar for a block.' },
  ] },
  { id: 'put-away', name: 'The man you put away', text: '“Kessler. Seven years I been practicing this.” He has both fists up. He was guilty. I think he was guilty.', not: NOT_THEIRS, choices: [
    { label: 'LET HIM SWING', text: 'You take a Wound. Take two cards out of your deck.', wound: true, pick: { what: 'remove', count: 2 }, done: 'He only needs the one. He looks at his hand after, like it let him down.' },
    { label: 'GIVE HIM MONEY', text: 'He says what’s ahead: the next 4 rows turn face-up.', cost: 10, flip: 4, done: 'He takes it. “I sleep on these streets, inspector. I know what’s on them.”' },
    { label: 'HIT HIM FIRST', text: 'A Cheap shot joins your deck.', dirty: 2, gain: { id: 'cheap-shot' }, done: 'He was still talking.' },
  ] },
  { id: 'flood', name: 'The flooded street', text: 'A main has gone. The street is a river with streetlamps in it.', choices: [
    { label: 'WADE', text: 'No time lost. One random card is ruined for the night.', minutes: 0, ruin: true, done: 'Up to the coat pockets. Something in there doesn’t survive it.' },
    { label: 'GO AROUND', text: 'Nothing is lost but time.', minutes: 20, done: 'Four blocks out of the way, with dry feet.' },
    { label: 'PAY FOR THE ROWBOAT', text: 'No time lost.', cost: 4, minutes: 0, done: 'A kid with one oar. He says he’s been waiting years for this.' },
  ] },
  { id: 'barber', name: 'The all-night barber', text: 'One lamp, one chair, one razor. “Sit. You look like a man who has not finished.”', not: ['nora'], choices: [
    { label: 'SIT DOWN', text: 'Upgrade one card.', minutes: 10, pick: { what: 'upgrade', count: 1 }, done: 'Hot towel, straight razor. I get up sharper than I sat down.' },
    { label: 'JUST LISTEN', text: 'The next 5 rows turn face-up.', cost: 4, flip: 5, done: 'Barbers hear everything. This one repeats it.' },
    { label: 'NOT TONIGHT', text: 'Nothing happens.', done: 'The bell over the door rings behind me. He’s already talking to the empty chair.' },
  ] },
  { id: 'runner', name: 'The runner', text: 'A boy comes round the corner at full tilt and shoves a canvas bag into my coat. Two men come round after him.', by: {
    ray: { choices: { 'SEND THEM THE WRONG WAY': { text: 'He leaves you smelling salts and a patrol car lift, if you have the pockets.', items: ['smelling-salts', 'patrol-lift'] } } },
    nora: { choices: { 'SEND THEM THE WRONG WAY': { text: 'He leaves you holy water and a candle stub, if you have the pockets.', items: ['holy-water', 'candle-stub'] } } },
    john: { choices: { 'SEND THEM THE WRONG WAY': { text: 'He leaves you aspirin and a hat, if you have the pockets.', items: ['aspirin', 'borrowed-hat'] } } },
    pruitt: { choices: { 'SEND THEM THE WRONG WAY': { text: 'He leaves you iodine and taxi fare, if you have the pockets.', items: ['iodine', 'taxi-fare'] } } },
  }, choices: [
    { label: 'KEEP THE BAG', text: '+$40. You are ambushed on your next walk.', cash: 40, jumped: true, done: 'Forty dollars in small bills. They saw my face. They’ll want to see it again.' },
    { label: 'HAND IT OVER', text: '+$10.', cash: 10, dirty: 1, done: 'They peel me off a ten. I don’t look to see which way the boy went. They do.' },
    { label: 'SEND THEM THE WRONG WAY', text: 'He leaves you a bandage and cab fare, if you have the pockets.', items: ['bandage', 'cab-fare'], done: 'I point at the river. He climbs out of an ash can and empties his own pockets into mine.' },
  ] },
  { id: 'newsman', name: 'The newsman', text: 'He sells the early edition from a doorway and never looks at the page. “It’s always the same news, friend.”',
    back: 'The same doorway, the same early edition. I know what’s on page one. I’ve read it before he prints it.', choices: [
      { label: 'TELL HIM THE HEADLINE', text: 'Pick 1 of 3 newsprint cards, already upgraded. Free.', again: true, offer: { paper: 'newsprint', up: true }, done: 'He looks at the page for the first time. Then he gives me the whole stack.' },
      { label: 'BUY ONE', text: 'The next 5 rows turn face-up.', cost: 3, flip: 5, done: 'He’s right. It’s the same news. But it says where.' },
      { label: 'BUY THE STACK', text: 'Pick 1 of 3 newsprint cards, already upgraded.', cost: 10, offer: { paper: 'newsprint', up: true }, done: 'He cuts the string. “Reading or burning?” I don’t know yet.' },
      { label: 'WALK PAST', text: 'Nothing happens.', first: true, done: 'He’s still talking when I turn the corner. It’s still the same news.' },
    ] },
  { id: 'laundry', name: 'The laundry', text: 'Steam, a back door, four men and a table. They play for photographs here. Nobody says whose.', by: { ray: { text: 'Steam, a back door, four men and a table. They play for favors here. Nobody says whose.', choices: { 'RAID IT': { done: 'Two go out the window. Two don’t. One of them has a badge. I know him.' } } }, nora: { text: 'Steam, a back door, four men and a table. They play for favors here. Nobody says whose.' }, john: { text: 'Steam, a back door, four men and a table. They play for favors here. Nobody says whose.' }, pruitt: { text: 'Steam, a back door, four men and a table. They play for favors here. Nobody says whose.' } }, choices: [
    { label: 'TRADE A CARD', text: 'Give up one card. Get a random one on better paper.', pick: { what: 'trade', count: 1 }, done: 'I put mine face-down. One comes back across the table.' },
    { label: 'RAID IT', text: 'A fight against two of them. Win and pick 1 of 3 photo cards.', fight: { encounter: 'cop-and-thug', photo: true }, done: 'Two go out the window. Two don’t. One of them has a badge.' },
    { label: 'CLOSE THE DOOR', text: 'Nothing happens.', done: 'The steam closes over it. You’d never know.' },
  ] },
  { id: 'police-car', name: 'The empty police car', text: 'A patrol car at the curb. Door open, engine running, radio talking to nobody.', by: {
    ray: { text: 'A patrol car at the curb. Door open, engine running, radio talking to nobody. I know the number. I used to drive it.' },
    nora: { choices: { 'TAKE THE CAR': { done: 'I learned on the Deacon’s hearse. This is easier. Nobody sings.' }, 'LEAVE IT': { done: 'I shut the door. The battery belongs to the city, and I can’t abide waste.' } } },
    john: { choices: { 'TAKE THE CAR': { text: 'Your next 3 walks take no time. Heat +4.', done: 'I can drive! Who knew I could drive?' }, 'LEAVE IT': { done: 'I shut the door for him. He’d do it for me. He’d be on the other side of it.' } } },
    pruitt: { choices: { 'TAKE THE CAR': { done: 'Technically it’s a loan. I’ve argued worse.' }, 'LEAVE IT': { done: 'I shut the door. Contributory negligence. I’d win that one.' } } },
  }, choices: [
    { label: 'LISTEN TO THE RADIO', text: 'Heat drops to 0.', minutes: 10, cool: true, done: 'They’re looking for me on Third. So I won’t be on Third.' },
    { label: 'TAKE THE CAR', text: 'Your next 3 walks take no time. Heat +2.', rides: 3, heat: 4, done: 'It still pulls to the left. They never fix anything.' },
    { label: 'LEAVE IT', text: 'Nothing happens.', done: 'I shut the door for him. Old habits.' },
  ] },
  { id: 'soup', name: 'The soup line', text: 'A mission with its lights on. Forty men, no talking. The sister hands me a bowl before I can say I’m not one of them.', by: { john: { text: 'A mission with its lights on. Forty men, no talking. The sister hands me a bowl and says my usual spot’s free.' } }, choices: [
    { label: 'EAT', text: 'One Wound gone, and +1 Nerve on turn 1 of your next fight.', minutes: 10, heal: 1, nerve: 1, done: 'Barley. I can’t remember the last thing I ate that was hot.' },
    { label: 'PUT MONEY IN THE POT', text: 'Take one card out of your deck.', cost: 10, pick: { what: 'remove', count: 1 }, done: '“God sees you,” she says. I ask her not to spread it around.' },
    { label: 'HELP YOURSELF TO THE POT', text: '+$15.', cash: 15, dirty: 2, done: 'Forty men, and not one of them says a word about it.' },
  ] },
  { id: 'same-man', name: 'The same man', text: 'Across the street, under the lamp. My hat. My coat. He lights a match with his thumb, the way I do.', guilt: 2, not: NOT_THEIRS, choices: [
    { label: 'FOLLOW HIM', text: 'A silver card joins your deck.', minutes: 20, dirty: 3, gain: 'silver', done: 'He never turns around. At the corner there’s nobody, and a print lying face-up on the wet stone.' },
    { label: 'CALL HIS NAME', text: 'You take a Wound. [RELIC].', wound: true, relic: true, done: 'He knows it. He crosses the street fast. When I get up, he’s left something on the curb.' },
    { label: 'LOOK AWAY', text: 'Nothing happens.', done: 'When I look back there’s only the lamp.' },
  ] },
];

/** Dec 23: two that could only happen to them, in their own voice (DRAFT). */
export const OWN_EVENTS: EventDef[] = [
  { id: 'locker', only: 'ray', name: 'The locker', text: 'They’ve put my old locker out on the curb. DOYLE, R., in my own handwriting. The new man wanted the space.', choices: [
    { label: 'OPEN IT', text: 'Upgrade one card.', minutes: 10, pick: { what: 'upgrade', count: 1 }, done: 'Tape, a towel, half a bottle of liniment. Dunn’s advice, written inside the door. I read it again.' },
    { label: 'TAKE THE PHOTO', text: 'Loyalty goes up. Take one card out of your deck.', loyalty: 8, pick: { what: 'remove', count: 1 }, done: 'Him and me, the day I got the badge. I leave something of mine on the shelf in its place.' },
    { label: 'SELL IT FOR SCRAP', text: '+$25. Loyalty goes down.', cash: 25, loyalty: -8, done: 'The scrap man asks who Doyle was. I tell him I never met the fella.' },
  ] },
  { id: 'kitchen-light', only: 'ray', name: 'The kitchen light', text: 'Our street. The kitchen light is on. He’s up. He’s always up when there’s something he hasn’t told me.', choices: [
    { label: 'GO IN', text: '[RELIC]. Loyalty goes up.', minutes: 20, relic: true, loyalty: 10, done: 'Eggs, coffee, no questions from either of us. When I leave he puts something in my coat and doesn’t say what it’s for.' },
    { label: 'GO THROUGH HIS COAT', text: 'The next 6 rows turn face-up. Loyalty goes down.', flip: 6, loyalty: -10, done: 'It’s on the hook by the back door. The duty sheet is in the left pocket. He taught me where to look.' },
    { label: 'WALK PAST', text: 'Nothing happens.', done: 'The light goes off before I reach the corner. He was waiting to see which way I’d go.' },
  ] },
  { id: 'collection-plate', only: 'nora', name: 'The collection plate', text: 'Somebody has left the plate out on the chapel steps. Forty-one dollars. I count it without deciding to, Dewey.', choices: [
    { label: 'TAKE IT', text: '+$40. +8 Undertow.', cash: 40, undertow: 8, done: 'I enter it under sundries. The water comes up one step.' },
    { label: 'PUT SOMETHING IN', text: '-8 Undertow.', cost: 10, undertow: -8, done: 'Ten dollars and no name. For a minute I can feel the stone under my shoes.' },
    { label: 'READ THE ENVELOPES', text: 'Pick 1 of 3 cards.', minutes: 10, offer: { paper: 'any' }, done: 'They write their names on them. Half of them gave more than they earn. I make a note of who.' },
  ] },
  { id: 'last-ferry', only: 'nora', name: 'The last ferry', text: 'The last ferry is tied up with its lamps on and nobody aboard. There’s a wet coat over the rail, Dewey. It’s your size.', choices: [
    { label: 'TRY THE POCKETS', text: '[RELIC]. +6 Undertow.', relic: true, undertow: 6, done: 'River water, a ticket stub, and something that was never yours. I take it anyway.' },
    { label: 'SIT DOWN ON THE DECK', text: '-4 Undertow, and +1 Nerve on turn 1 of your next 2 fights.', minutes: 15, undertow: -4, nerve: 2, done: 'I tell you about my day. You always were a good listener when you weren’t there.' },
    { label: 'FOLD IT', text: 'Nothing happens.', done: 'I fold it over the rail and go. You never folded anything in your life.' },
  ] },
  { id: 'bar-tab', only: 'john', name: 'The bar tab', text: 'A bar I don’t know. The barman knows me. Forty nights on the slate, every one of them signed John Doe.', choices: [
    { label: 'PAY IT', text: '-3 Drink. Take one card out of your deck.', cost: 10, drink: -3, pick: { what: 'remove', count: 1 }, done: 'He wipes the slate. Forty nights, gone. That makes two of us.' },
    { label: 'ADD ONE MORE', text: '+2 Drink. Upgrade one card.', drink: 2, pick: { what: 'upgrade', count: 1 }, done: 'Same stool, same glass. My hand knows where the glass is before I do.' },
    { label: 'TURN THE SLATE OVER', text: 'The next 5 rows turn face-up.', minutes: 10, flip: 5, done: 'Somebody drew a map on the back. It’s a good map. It’s my handwriting.' },
  ] },
  { id: 'bench', only: 'john', name: 'The bench', text: 'That’s my bench. There’s a fella asleep on it, under my newspaper, in my spot.', choices: [
    { label: 'SIT WITH HIM', text: '-2 Drink, and one Wound gone.', minutes: 20, drink: -2, heal: 1, done: 'He snores like a tugboat. Nobody bothers two men on a bench.' },
    { label: 'SWAP HATS', text: 'Heat goes down by 3.', heat: -3, done: 'His is worse. Nobody’s looking for his.' },
    { label: 'LOOK UNDER THE SPORTS PAGE', text: '[RELIC]. +1 Drink.', relic: true, drink: 1, done: 'There’s a bottle, and something under the bottle. I have one. It’s only polite.' },
  ] },
  { id: 'affidavit', only: 'pruitt', name: 'The unsigned affidavit', text: 'An envelope on the courthouse steps with my name on it. One affidavit, sworn, dated and witnessed. Everything but the signature.', choices: [
    { label: 'SIGN IT', text: 'A rare card joins your deck. +8 Deacon.', gain: 'photo', deacon: 8, done: 'H. Pruitt, attorney at law. My hand doesn’t even shake. That ought to worry somebody.' },
    { label: 'FILE IT UNSIGNED', text: 'Pick 1 of 3 cards. +5 Friend.', minutes: 10, friend: 5, offer: { paper: 'any' }, done: 'The night clerk stamps anything. Across the street, somebody puts out a cigarette and leaves.' },
    { label: 'BURN IT', text: 'Take one card out of your deck.', minutes: 10, pick: { what: 'remove', count: 1 }, done: 'It takes three matches. That’s good paper. Somebody paid for that paper.' },
  ] },
  { id: 'juror-nine', only: 'pruitt', name: 'Juror number nine', text: 'He stops me under a lamp. “You don’t remember me, counselor. Juror number nine. I voted the way they told me to.”', choices: [
    { label: 'HEAR HIM OUT', text: 'Upgrade one card.', minutes: 15, pick: { what: 'upgrade', count: 1 }, done: 'It takes him a quarter of an hour to say one word. I’ve had clients like that. I write it down.' },
    { label: 'ASK WHO TOLD HIM', text: 'You take a Wound. [RELIC].', wound: true, relic: true, done: 'He tells me. Then he hits me, because now we both know. He leaves something on the step for my trouble.' },
    { label: 'PAY THE MAN', text: '+1 Nerve on turn 1 of your next 3 fights.', cost: 10, nerve: 3, done: '“What’s it for?” A witness fee, I tell him. He says nobody ever paid him to tell the truth.' },
  ] },
];
/** Written, but still without a photograph: left off the map until theirs is in art/game/events (then take the id out). */
export const EVENTS_WAITING = new Set<string>(['locker', 'kitchen-light', 'last-ferry', 'bar-tab', 'bench', 'affidavit', 'juror-nine']);
const ALL_EVENTS = [...EVENT_LIST, ...OWN_EVENTS];
export const EVENT: Record<string, EventDef> = Object.fromEntries(ALL_EVENTS.map((e) => [e.id, e]));

/** Only Kessler's cards are called after their paper: everybody else hears common, rare. */
const plainPaper = (t: string): string => t.replace('newsprint', 'common').replace(/photo card/g, 'rare card').replace('Get a random one on better paper', 'Get a better one, picked at random');
const HERO_EVENTS: Partial<Record<Hero, EventDef[]>> = {};
/** The events this hero can meet, in this hero's words. */
export function eventsOf(hero: Hero | undefined): EventDef[] {
  const h = hero ?? 'kessler';
  return (HERO_EVENTS[h] ??= ALL_EVENTS.filter((e) => !EVENTS_WAITING.has(e.id) && (!e.only || e.only === h) && !e.not?.includes(h)).map((e) => {
    if (h === 'kessler') return e;
    const by = e.by?.[h];
    return { ...e, ...(by?.text ? { text: by.text } : {}), ...(by?.back ? { back: by.back } : {}), choices: e.choices.map((c) => { const d = { ...c, ...by?.choices?.[c.label] }; return { ...d, text: plainPaper(d.text) }; }) };
  }));
}
/** One event in this hero's words. */
export const eventOf = (id: string, hero: Hero | undefined): EventDef => eventsOf(hero).find((e) => e.id === id) ?? EVENT[id]!;
/** What a Dirty choice costs, as the red stamp says it. */
export const dirtyTag = (hero: Hero | undefined, dirty: number): string => (hero === 'ray' ? 'Loyalty down' : hero === 'nora' ? `+${dirty * DIRTY_COST.nora} Undertow` : hero === 'john' ? `+${DIRTY_COST.john} Drink` : hero === 'pruitt' ? `+${dirty * DIRTY_COST.pruitt} Deacon` : 'Dirty');
