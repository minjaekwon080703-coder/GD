// Exhibits (Dec 22, 2026, thread "Add relics alongside keepsakes"): Darkroom's version of Slay the Spire's relics.
// Small objects picked up on the way, tagged Exhibit A, B, C... in the order they were found. They work by themselves, there
// is no limit on how many you carry, and every one is kept across dawns (the person's pick). Kessler's since Dec 22; Ray,
// Nora, John and Pruitt since Dec 23: the shared ones that suit them, and five of their own each. Keepsakes are a separate thing.
// The rules are in engine/fight.ts and engine/night.ts (search for "exhibit"); the numbers are here.
import type { Hero } from '../engine/types';

export type RelicKind = 'plain' | 'boss';
export interface RelicDef {
  id: string; name: string; kind: RelicKind;
  /** What it does, one or two plain sentences (hover note, shop, boss choice). */
  text: string;
  /** The catch of a boss exhibit (printed in red under its text). */
  catch?: string;
  /** Counts up to this, then does its thing: the number is shown on it. */
  every?: number;
  /** Leans on one hero's own cards (his echoes, his Dirty cards, his darkroom), so nobody else can find it. The rest are shared. */
  only?: Hero;
  /** Shared, but not with these: it leans on something their game hasn't got (Pruitt has next to no Evidence cards, John is never ambushed). */
  not?: readonly Hero[];
  /** A bad card that comes with it and can't be taken out of the deck (data/cards.ts, CURSES). */
  curse?: string;
}

export const RELICS_ON = { on: true };
/** Whose games have exhibits. */
const EXHIBIT_HEROES: readonly Hero[] = ['kessler', 'ray', 'nora', 'john', 'pruitt'];
export const relicsFor = (hero: Hero | undefined): boolean => RELICS_ON.on && EXHIBIT_HEROES.includes(hero ?? 'kessler');

export const RELIC_N = {
  matchbox: 8, nail: 10, dice: 3, cordTurns: 3, cordHit: 8, statusTurns: 2, tinCalm: 8, umbrella: 6, ticketDraw: 2, coffee: 1, keys: 1,
  candleDraw: 2, dogTagDraw: 2, ashtray: 4, wallet: 6, pawnOff: 3, bossNerve: 1, shoesDraw: 1, shoesMinutes: 5, posterEdge: 2, posterHeat: 2,
  keyCalm: 3, bullet: 8, crowbar: 3, ace: 2, clockTurn: 4, clockEdge: 2, paperCalm: 5, cueBall: 8, letter: 0.1, mapMinutes: 5, hotelMinutes: 30, belt: 1, cracker: 4,
  razorHit: 3, razorCalm: 2,
  // Dec 22, the third batch (up to 100)
  gloves: 1, brick: 10, carWalks: 2, radioDraw: 1, typeCards: 4, addPer: 15, addMax: 3, mug: 5, potTurn: 3, potNerve: 2, shot: 6, mint: 2, toeTag: 6,
  nickel: 5, bills: 15, raffle: 3, raffleTimes: 3, ledger: 5, bucket: 2, pockets: 1, photoAt: 20, photoEdge: 2, safelight: 2, tray: 1, can: 3, spike: 5, spikeCost: 2,
  cylinder: 6, cylinderHit: 6, cross: 1, kinds: 3, kindsDraw: 2, safe: 15, fedora: 0.5, smokes: 1, ether: 1, book: 1, letterEdge: 2, seen: 2, dagger: 6, hourglass: 3,
  horseshoe: 12, recordTurn: 2, recordTurns: 2, dominoCards: 3, domino: 4, teddy: 0.5, pearls: 2, trap: 5, lampRows: 2, cork: 3, eye: 6,
  gavelNerve: 1, gavelDraw: 1, scalesCalm: 5, scalesNerve: 1, padlock: 6, pipe: 2, pipeHeat: 2, dynamite: 12, dynamiteMinutes: 4, dollDraw: 2, bell: 3, maskCards: 1,
  // Dec 23, the other four heroes' own
  metronome: 4, capFlash: 2, whistleAt: 5, whistle: 10, coinChain: 2, coinMinutes: 1,
  ink: 2, abacus: 6, ring: 5, shipsBell: 2, boxOwed: 3, boxUndertow: 2,
  ice: 2, shaker: 1, pledge: 9, wineCork: 3, shineTurns: 2, shineDrink: 1,
  book2: 1, rubber: 3, pitcherAt: 8, pitcher: 1, wallTurn: 6, wall: 4, caseDraw: 1,
  /** One falls out of their pockets every this many street fights won, counted over the whole case. */
  dropEvery: 3,
  price: 25,
  /** What a boss lays out. */
  bossChoice: 3,
} as const;
const N = RELIC_N;

export const RELICS: RelicDef[] = [
  { id: 'matchbox', name: 'Matchbox', kind: 'plain', every: N.matchbox, text: `Every ${N.matchbox}th Strike or Pressure you play hits twice as hard.` },
  { id: 'bent-nail', name: 'Bent nail', kind: 'plain', every: N.nail, text: `Every ${N.nail}th card you play gives ${N.bossNerve} Nerve.` },
  { id: 'dice', name: 'Loaded die', kind: 'plain', text: `Play ${N.dice} Strikes or Pressures in one turn: +1 Edge for the rest of the fight.` },
  { id: 'phone-cord', name: 'Telephone receiver', kind: 'plain', every: N.cordTurns, text: `Every ${N.cordTurns}rd turn, deal ${N.cordHit} damage to everyone.` },
  { id: 'red-handkerchief', name: 'Red handkerchief', kind: 'plain', text: `Everyone starts the fight Rattled for ${N.statusTurns} turns.` },
  { id: 'broken-glasses', name: 'Broken glasses', kind: 'plain', text: `Everyone starts the fight Off balance for ${N.statusTurns} turns.` },
  { id: 'cigar-tin', name: 'Cigar tin', kind: 'plain', text: `Start every fight with ${N.tinCalm} Calm.` },
  { id: 'umbrella', name: 'Umbrella', kind: 'plain', text: `Up to ${N.umbrella} unused Calm stays for your next turn.` },
  { id: 'bus-ticket', name: 'Bus ticket', kind: 'plain', text: `Draw ${N.ticketDraw} more cards on your first turn.` },
  { id: 'cold-coffee', name: 'Cold coffee', kind: 'plain', text: `+${N.coffee} Nerve on your first turn.` },
  { id: 'key-ring', name: 'Ring of keys', kind: 'plain', text: `${N.keys} unspent Nerve carries over to your next turn.` },
  { id: 'candle-end', name: 'Candle', kind: 'plain', text: `End a turn with an empty hand: draw ${N.candleDraw} more next turn.` },
  { id: 'dog-tag', name: 'Dog tag', kind: 'plain', text: `The first time a hit costs you minutes in a fight, draw ${N.dogTagDraw}.` },
  { id: 'empty-bottle', name: 'Empty bottle', kind: 'plain', text: 'When someone goes down and others are still standing, gain 1 Nerve and draw 1.' },
  { id: 'ashtray', name: 'Ashtray', kind: 'plain', text: `Whenever one of your cards burns or Fades, deal ${N.ashtray} damage to everyone.` },
  { id: 'magnifying-glass', name: 'Magnifying glass', kind: 'plain', not: ['pruitt'], text: 'Whenever you catch a lie, draw 1.' },
  { id: 'black-glove', name: 'Black gloves', kind: 'plain', only: 'kessler', text: 'The first Dirty card you play each fight costs no Nerve and no minutes. Its Guilt still counts.' },
  { id: 'wallet-photo', name: 'Empty wallet', kind: 'plain', text: `Win a fight without losing a minute: +$${N.wallet}.` },
  { id: 'pawn-ticket', name: 'Pawn ticket', kind: 'plain', text: `Everything at the pawn shop costs $${N.pawnOff} less.` },
  { id: 'wedding-ring', name: 'Wedding rings', kind: 'plain', text: 'Once a night, the blow that would knock you out costs you nothing.' },
  // Dec 22, the second batch (the person: "think we can get more exhibits")
  { id: 'handcuffs', name: 'Handcuffs', kind: 'plain', not: ['ray', 'pruitt'], text: `Every Evidence card you play also gives ${N.keyCalm} Calm.` },
  { id: 'spent-bullet', name: 'Spare bullets', kind: 'plain', text: `Your first Strike or Pressure each fight deals ${N.bullet} more damage.` },
  { id: 'pipe-wrench', name: 'Pipe wrench', kind: 'plain', text: `Your cards deal ${N.crowbar} more damage to anyone Rattled or Off balance.` },
  { id: 'marked-ace', name: 'Marked aces', kind: 'plain', text: `The first card you play each fight that costs ${N.ace} Nerve or more is free.` },
  { id: 'sewing-kit', name: 'Sewing kit', kind: 'plain', text: 'The first Wound you would take each fight is stitched up on the spot.' },
  { id: 'alarm-clock', name: 'Alarm clock', kind: 'plain', text: `On turn ${N.clockTurn} of every fight, gain ${N.clockEdge} Edge.` },
  { id: 'rolled-newspaper', name: 'Rolled newspaper', kind: 'plain', text: `End a turn with no Calm: you get ${N.paperCalm} Calm before they act.` },
  { id: 'eight-ball', name: 'Eight ball', kind: 'plain', text: `When someone goes down, everyone else takes ${N.cueBall} damage.` },
  { id: 'love-letter', name: 'Love letters', kind: 'plain', text: `Suspects start every interrogation with ${N.letter * 100}% less Composure.` },
  { id: 'compass', name: 'Brass compass', kind: 'plain', text: `Crossing to another lane takes ${N.mapMinutes} minutes less.` },
  { id: 'hotel-key', name: 'Hotel key', kind: 'plain', text: `When you are knocked out, you wake up ${N.hotelMinutes} minutes sooner.` },
  { id: 'film-spool', name: 'Film spool', kind: 'plain', only: 'kessler', text: 'Whenever your discard pile is shuffled back into your draw pile, gain 1 Nerve.' },
  { id: 'leather-belt', name: 'Leather belt', kind: 'plain', text: `Every hit on you costs ${N.belt} minute less.` },
  { id: 'chess-knight', name: 'Chess knight', kind: 'plain', text: 'End a turn without playing a Strike or a Pressure: +1 Nerve next turn.' },
  { id: 'firecracker', name: 'Firecrackers', kind: 'plain', text: `Whenever you leave someone Rattled or Off balance, they also take ${N.cracker} damage.` },
  // Dec 22, the third batch (the person: "can we get even more? ... near hundreds is fine")
  { id: 'gauze', name: 'Roll of gauze', kind: 'plain', text: 'The first Wound you draw each fight burns, and you draw another card.' },
  { id: 'boxing-gloves', name: 'Boxing gloves', kind: 'plain', text: `Start every fight with ${N.gloves} Edge.` },
  { id: 'brick', name: 'Loose brick', kind: 'plain', text: `At the start of every fight, whoever has the most Grit or Composure takes ${N.brick} damage.` },
  { id: 'toy-car', name: 'Toy car', kind: 'plain', text: `Your first ${N.carWalks} walks every night take no time.` },
  { id: 'radio', name: 'Old radio', kind: 'plain', text: `Draw ${N.radioDraw} more card on every second turn.` },
  { id: 'typewriter', name: 'Typewriter', kind: 'plain', text: `The ${N.typeCards}th card you play in a turn draws 1.` },
  { id: 'adding-machine', name: 'Adding machine', kind: 'plain', text: `Your Strikes and Pressures deal 1 more damage for every $${N.addPer} you carry, up to ${N.addMax}.` },
  { id: 'beer-mug', name: 'Beer mug', kind: 'plain', text: `Win a fight: you get back up to ${N.mug} of the minutes it cost you.` },
  { id: 'coffee-pot', name: 'Coffee pot', kind: 'plain', text: `+${N.potNerve} Nerve on turn ${N.potTurn} of every fight.` },
  { id: 'shot-glass', name: 'Shot glass', kind: 'plain', text: `Your first Calm card each fight gives ${N.shot} more Calm.` },
  { id: 'mint-tin', name: 'Tin of mints', kind: 'plain', text: `Every card you play for 0 Nerve gives ${N.mint} Calm.` },
  { id: 'toe-tag', name: 'Toe tag', kind: 'plain', text: `When someone goes down, gain ${N.toeTag} Calm.` },
  { id: 'buffalo-nickel', name: 'Buffalo nickel', kind: 'plain', text: `Street fights you win pay $${N.nickel} more.` },
  { id: 'roll-of-bills', name: 'Roll of bills', kind: 'plain', text: `Start every night with $${N.bills} more.` },
  { id: 'raffle-ticket', name: 'Raffle ticket', kind: 'plain', every: N.raffle, text: `Every ${N.raffle}rd street fight you win in a night pays triple.` },
  { id: 'black-ledger', name: 'Black ledger', kind: 'plain', not: ['pruitt'], text: `After you play an Evidence card, your next Strike or Pressure that turn deals ${N.ledger} more damage.` },
  { id: 'bucket', name: 'Dented bucket', kind: 'plain', text: `End your turn: everyone takes ${N.bucket} damage for each card left in your hand.` },
  { id: 'lockbox', name: 'Locker trunk', kind: 'plain', text: 'You have one more pocket for items.' },
  { id: 'class-photo', name: 'Class photo', kind: 'plain', text: `Once a fight has cost you ${N.photoAt} minutes, gain ${N.photoEdge} Edge.` },
  { id: 'case-envelope', name: 'Case envelope', kind: 'plain', not: ['pruitt'], text: 'The first Evidence card you play each fight costs no Nerve.' },
  { id: 'safelight', name: 'Safelight', kind: 'plain', only: 'kessler', text: `Your upgraded Strikes and Pressures deal ${N.safelight} more damage.` },
  { id: 'developing-tray', name: 'Developing tray', kind: 'plain', only: 'kessler', text: `On the first turn of every fight, your upgraded cards cost ${N.tray} less Nerve.` },
  { id: 'film-can', name: 'Film can', kind: 'plain', only: 'kessler', text: `Every time a card echoes, gain ${N.can} Calm.` },
  { id: 'paper-spike', name: 'Paper spike', kind: 'plain', text: `Strikes and Pressures that cost ${N.spikeCost} Nerve or more deal ${N.spike} more damage.` },
  { id: 'binder-clip', name: 'Binder clip', kind: 'plain', not: ['pruitt'], text: 'Evidence cards you don’t play stay in your hand for the next turn.' },
  { id: 'revolver-cylinder', name: 'Revolver cylinder', kind: 'plain', every: N.cylinder, text: `Every ${N.cylinder}th Strike or Pressure you play also deals ${N.cylinderHit} damage to everyone.` },
  { id: 'chapel-cross', name: 'Chapel cross', kind: 'plain', only: 'kessler', text: `Every Dirty card you play adds ${N.cross} less Guilt.` },
  { id: 'guitar', name: 'Busker’s guitar', kind: 'plain', text: `Play ${N.kinds} different kinds of card in one turn: draw ${N.kindsDraw}.` },
  { id: 'little-safe', name: 'Little safe', kind: 'plain', text: `Up to $${N.safe} you haven’t spent is still yours after dawn.` },
  { id: 'fedora', name: 'Grey fedora', kind: 'plain', not: ['john'], text: 'Heat brings half as many ambushes.' },
  { id: 'smokes', name: 'Last two cigarettes', kind: 'plain', text: `When their turn costs you no minutes, draw ${N.smokes} more on yours.` },
  { id: 'ether', name: 'Jar of ether', kind: 'plain', text: `When you leave someone Rattled or Off balance, it lasts ${N.ether} turn longer.` },
  { id: 'guest-book', name: 'Guest book', kind: 'plain', not: ['pruitt'], text: `Whenever you catch a lie, gain ${N.book} Nerve.` },
  { id: 'sealed-letter', name: 'Sealed letter', kind: 'plain', text: `Your first fight every night starts with ${N.letterEdge} Edge.` },
  { id: 'doctors-bag', name: 'Doctor’s bag', kind: 'plain', text: 'Win a fight: one Wound comes out of your deck.' },
  { id: 'binoculars', name: 'Binoculars', kind: 'plain', text: 'You always see one move further ahead.' },
  { id: 'dagger', name: 'Old dagger', kind: 'plain', text: `The first hit on anyone who hasn’t been hurt yet deals ${N.dagger} more damage.` },
  { id: 'hourglass', name: 'Hourglass', kind: 'plain', every: N.hourglass, text: `Every ${N.hourglass}rd turn, gain 1 Nerve. The count carries over between fights.` },
  { id: 'horseshoe', name: 'Rusty horseshoe', kind: 'plain', text: `No single hit on you is worth more than ${N.horseshoe} minutes.` },
  { id: 'gramophone', name: 'Gramophone', kind: 'plain', text: `On turn ${N.recordTurn} of every fight, everyone is Off balance for ${N.recordTurns} turns.` },
  { id: 'domino', name: 'Double six', kind: 'plain', text: `Every ${N.dominoCards}rd card you play in a turn deals ${N.domino} damage to everyone.` },
  { id: 'teddy-bear', name: 'Teddy bear', kind: 'plain', text: 'The first hit that gets through each fight costs you half as much.' },
  { id: 'pearl-necklace', name: 'Pearl necklace', kind: 'plain', only: 'kessler', text: `Win a fight without playing a Dirty card: ${N.pearls} less Guilt.` },
  { id: 'mousetrap', name: 'Mousetrap', kind: 'plain', text: `Whoever costs you minutes with a hit takes ${N.trap} damage.` },
  { id: 'street-lamp', name: 'Street lamp', kind: 'plain', text: `The pins in the next ${N.lampRows} rows are always face up.` },
  { id: 'perfume', name: 'Perfume bottle', kind: 'plain', text: 'The first time your Heat would go up each night, it doesn’t.' },
  { id: 'hand-mirror', name: 'Hand mirror', kind: 'plain', only: 'kessler', text: 'The first Strike or Pressure you play each fight echoes on your next turn.' },
  { id: 'corkscrew', name: 'Corkscrew', kind: 'plain', text: `End your turn with no Nerve left: gain ${N.cork} Calm before they act.` },
  { id: 'evil-eye', name: 'Glass eye charm', kind: 'plain', not: ['pruitt'], text: `Whenever you catch a lie, the liar takes ${N.eye} damage.` },
  { id: 'blackthorn', name: 'Blackthorn stick', kind: 'boss', text: `+${N.bossNerve} Nerve every turn.`, catch: 'Street fights pay no cash.' },
  { id: 'dead-bulb', name: 'Dead bulb', kind: 'boss', only: 'kessler', text: `+${N.bossNerve} Nerve every turn.`, catch: 'In street fights you can’t see what they will do next.' },
  { id: 'dead-mans-shoes', name: 'Dead man’s shoes', kind: 'boss', text: `Draw ${N.shoesDraw} more card every turn.`, catch: `Every walk takes ${N.shoesMinutes} more minutes.` },
  { id: 'wanted-poster', name: 'Wanted poster', kind: 'boss', not: ['john'], text: `+${N.posterEdge} Edge in every fight.`, catch: `Heat can’t drop below ${N.posterHeat}.` },
  { id: 'pill-bottle', name: 'Bottle of pills', kind: 'boss', text: `+${N.bossNerve} Nerve every turn.`, catch: 'Every fight starts with a Wound in your draw pile.' },
  { id: 'straight-razor', name: 'Straight razor', kind: 'boss', text: `Your Strikes and Pressures deal ${N.razorHit} more damage.`, catch: `Your Calm cards give ${N.razorCalm} less Calm.` },
  { id: 'gas-mask', name: 'Gas mask', kind: 'boss', text: `+${N.bossNerve} Nerve every turn.`, catch: 'After a fight you pick from one card less.' },
  { id: 'padlock', name: 'Rusty padlock', kind: 'boss', text: `+${N.bossNerve} Nerve every turn.`, catch: `You can’t play more than ${N.padlock} cards in a turn.` },
  { id: 'scales', name: 'Brass scales', kind: 'boss', text: `Start every turn with ${N.scalesCalm} Calm.`, catch: `${N.scalesNerve} less Nerve on your first turn.` },
  { id: 'briar-pipe', name: 'Briar pipe', kind: 'boss', text: `The first card you play every turn costs ${N.pipe} less Nerve.`, catch: 'Every fight brings Heat.' },
  { id: 'gavel', name: 'Judge’s gavel', kind: 'boss', text: `In interrogations, +${N.gavelNerve} Nerve and draw ${N.gavelDraw} more every turn.`, catch: 'In street fights you draw 1 less every turn.' },
  { id: 'dynamite', name: 'Stick of dynamite', kind: 'boss', text: `Every fight starts with ${N.dynamite} damage to everyone.`, catch: `It costs you ${N.dynamiteMinutes} minutes too.` },
  // These come with a card you can never get rid of, or take your deck away (the person: "stuff like that").
  { id: 'desk-bell', name: 'Night desk bell', kind: 'boss', curse: 'dead-weight', text: `Take it and you get ${N.bell} more exhibits on the spot.`, catch: 'A Dead weight joins your deck: it does nothing, and it can’t be removed.' },
  { id: 'voodoo-doll', name: 'Pin doll', kind: 'boss', curse: 'bad-blood', text: `Draw ${N.dollDraw} more cards every turn.`, catch: 'Bad blood joins your deck: while you hold it, every card you play costs you 1 minute. It can’t be removed.' },
  { id: 'skull', name: 'Old skull', kind: 'boss', curse: 'cold-sweat', text: `+${N.bossNerve} Nerve every turn.`, catch: 'A Cold sweat joins your deck: it costs you 2 minutes whenever you end a turn holding it. It can’t be removed.' },
  { id: 'suitcase', name: 'Two old suitcases', kind: 'boss', text: 'Every card you start the night with becomes a random better one.', catch: 'You don’t choose them, and they are different every night.' },
];
// ---- Dec 23, the other four heroes' own: four ordinary ones and one from a boss each ----
RELICS.push(
  // Ray: the two-step
  { id: 'metronome', name: 'Metronome', kind: 'plain', only: 'ray', every: N.metronome, text: `Every ${N.metronome}th time you change sides, gain 1 Nerve.` },
  { id: 'jump-rope', name: 'Jump rope', kind: 'plain', only: 'ray', text: 'The first time in a fight that your Chain would be cut in half, it isn’t.' },
  { id: 'police-cap', name: 'Police cap', kind: 'plain', only: 'ray', text: `A side you only play to keep the Chain going is worth ${N.capFlash} more.` },
  { id: 'gym-whistle', name: 'Gym whistle', kind: 'plain', only: 'ray', text: `The first time your Chain reaches ${N.whistleAt} in a fight, deal ${N.whistle} damage to everyone.` },
  { id: 'two-headed-coin', name: 'Two headed coin', kind: 'boss', only: 'ray', text: `+${N.coinChain} Chain every turn.`, catch: `Playing the same side twice in a row costs you ${N.coinMinutes} minute.` },
  // Nora: the slow debt and the bay
  { id: 'inkwell', name: 'Inkwell', kind: 'plain', only: 'nora', text: `The first time you write an Owed mark each fight, you write ${N.ink} more.` },
  { id: 'abacus', name: 'Abacus', kind: 'plain', only: 'nora', every: N.abacus, text: `Every ${N.abacus}th Owed mark you write counts twice.` },
  { id: 'life-ring', name: 'Life ring', kind: 'plain', only: 'nora', text: `Whenever the bay takes a card, gain ${N.ring} Calm.` },
  { id: 'ships-bell', name: 'Ship’s bell', kind: 'plain', only: 'nora', text: `When someone folds under what they owe, everyone else owes ${N.shipsBell} more.` },
  { id: 'poor-box', name: 'Poor box', kind: 'boss', only: 'nora', text: `Everyone starts the fight owing you ${N.boxOwed}.`, catch: `Every fight raises your Undertow by ${N.boxUndertow}.` },
  // John: the glass
  { id: 'ice-bucket', name: 'Ice bucket', kind: 'plain', only: 'john', text: `While you are drunk, every hit on you costs ${N.ice} minutes less.` },
  { id: 'cocktail-shaker', name: 'Cocktail shaker', kind: 'plain', only: 'john', text: `The first time each turn that you turn drunk or sober, draw ${N.shaker}.` },
  { id: 'pledge', name: 'Temperance medal', kind: 'plain', only: 'john', text: `Once a fight, a drink that would put you under stops at Drink ${N.pledge}.` },
  { id: 'wine-cork', name: 'Champagne cork', kind: 'plain', only: 'john', text: `Whenever your Drink goes up in a fight, gain ${N.wineCork} Calm.` },
  { id: 'moonshine', name: 'Jug of moonshine', kind: 'boss', only: 'john', text: `+${N.bossNerve} Nerve every turn.`, catch: `Every second turn of a fight, your Drink goes up by ${N.shineDrink}.` },
  // Pruitt: the long defense
  { id: 'law-book', name: 'Law book', kind: 'plain', only: 'pruitt', text: `Whenever an Objection springs, draw ${N.book2} more next turn.` },
  { id: 'rubber-stamp', name: 'Rubber stamp', kind: 'plain', only: 'pruitt', text: `${N.rubber} more of your unused Calm stays for your next turn.` },
  { id: 'water-pitcher', name: 'Water pitcher', kind: 'plain', only: 'pruitt', text: `Start a turn with ${N.pitcherAt} or more Calm kept from the last one: +${N.pitcher} Nerve.` },
  { id: 'wall-clock', name: 'Wall clock', kind: 'plain', only: 'pruitt', text: `From turn ${N.wallTurn} of a fight, your cards deal ${N.wall} more damage.` },
  { id: 'briefcase', name: 'Leather briefcase', kind: 'boss', only: 'pruitt', text: 'All of your unused Calm stays for your next turn, not half.', catch: `You draw ${N.caseDraw} card less every turn.` },
);
export const RELIC: Record<string, RelicDef> = Object.fromEntries(RELICS.map((r) => [r.id, r]));
/** What this hero can find: everything shared, and the hero's own. */
/** Finished, but still without a photograph: nobody finds these until theirs is in art/game/exhibits (then take the id out). */
export const RELICS_WAITING = new Set<string>(['metronome', 'jump-rope', 'gym-whistle', 'two-headed-coin', 'inkwell', 'abacus', 'life-ring', 'ships-bell', 'poor-box', 'ice-bucket', 'cocktail-shaker', 'pledge', 'wine-cork', 'moonshine', 'law-book', 'rubber-stamp', 'water-pitcher', 'wall-clock', 'briefcase']);
export const relicPool = (hero: Hero | undefined): RelicDef[] => RELICS.filter((r) => !RELICS_WAITING.has(r.id) && (!r.only || r.only === (hero ?? 'kessler')) && !r.not?.includes(hero ?? 'kessler'));
/** A, B ... Z, then AA, BB. */
export const exhibitLetter = (i: number): string => String.fromCharCode(65 + (i % 26)).repeat(1 + Math.floor(i / 26));
