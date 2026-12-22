// Exhibits (Dec 22, 2026, thread "Add relics alongside keepsakes"): Darkroom's version of Slay the Spire's relics.
// Small objects Kessler picks up, tagged Exhibit A, B, C... in the order he found them. They work by themselves, there is
// no limit on how many he carries, and he keeps every one across dawns (the person's pick). Keepsakes are a separate thing.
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
}

export const RELICS_ON = { on: true };
/** Exhibits are Kessler's only, for now. */
export const relicsFor = (hero: Hero | undefined): boolean => RELICS_ON.on && (hero ?? 'kessler') === 'kessler';

export const RELIC_N = {
  matchbox: 8, nail: 10, dice: 3, cordTurns: 3, cordHit: 8, statusTurns: 2, tinCalm: 8, umbrella: 6, ticketDraw: 2, coffee: 1, keys: 1,
  candleDraw: 2, dogTagDraw: 2, ashtray: 4, wallet: 6, pawnOff: 3, bossNerve: 1, shoesDraw: 1, shoesMinutes: 5, posterEdge: 2, posterHeat: 2,
  keyCalm: 3, bullet: 8, crowbar: 3, ace: 2, clockTurn: 4, clockEdge: 2, paperCalm: 5, cueBall: 8, letter: 0.1, mapMinutes: 5, hotelMinutes: 30, belt: 1, cracker: 4,
  razorHit: 3, razorCalm: 2,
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
  { id: 'magnifying-glass', name: 'Magnifying glass', kind: 'plain', text: 'Whenever you catch a lie, draw 1.' },
  { id: 'black-glove', name: 'Black gloves', kind: 'plain', text: 'The first Dirty card you play each fight costs no Nerve and no minutes. Its Guilt still counts.' },
  { id: 'wallet-photo', name: 'Empty wallet', kind: 'plain', text: `Win a fight without losing a minute: +$${N.wallet}.` },
  { id: 'pawn-ticket', name: 'Pawn ticket', kind: 'plain', text: `Everything at the pawn shop costs $${N.pawnOff} less.` },
  { id: 'wedding-ring', name: 'Wedding rings', kind: 'plain', text: 'Once a night, the blow that would knock you out costs you nothing.' },
  // Dec 22, the second batch (the person: "think we can get more exhibits")
  { id: 'handcuffs', name: 'Handcuffs', kind: 'plain', text: `Every Evidence card you play also gives ${N.keyCalm} Calm.` },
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
  { id: 'film-spool', name: 'Film spool', kind: 'plain', text: 'Whenever your discard pile is shuffled back into your draw pile, gain 1 Nerve.' },
  { id: 'leather-belt', name: 'Leather belt', kind: 'plain', text: `Every hit on you costs ${N.belt} minute less.` },
  { id: 'chess-knight', name: 'Chess knight', kind: 'plain', text: 'End a turn without playing a Strike or a Pressure: +1 Nerve next turn.' },
  { id: 'firecracker', name: 'Firecrackers', kind: 'plain', text: `Whenever you leave someone Rattled or Off balance, they also take ${N.cracker} damage.` },
  { id: 'blackthorn', name: 'Blackthorn stick', kind: 'boss', text: `+${N.bossNerve} Nerve every turn.`, catch: 'Street fights pay no cash.' },
  { id: 'dead-bulb', name: 'Dead bulb', kind: 'boss', text: `+${N.bossNerve} Nerve every turn.`, catch: 'In street fights you can’t see what they will do next.' },
  { id: 'dead-mans-shoes', name: 'Dead man’s shoes', kind: 'boss', text: `Draw ${N.shoesDraw} more card every turn.`, catch: `Every walk takes ${N.shoesMinutes} more minutes.` },
  { id: 'wanted-poster', name: 'Wanted poster', kind: 'boss', text: `+${N.posterEdge} Edge in every fight.`, catch: `Heat can’t drop below ${N.posterHeat}.` },
  { id: 'pill-bottle', name: 'Bottle of pills', kind: 'boss', text: `+${N.bossNerve} Nerve every turn.`, catch: 'Every fight starts with a Wound in your draw pile.' },
  { id: 'straight-razor', name: 'Straight razor', kind: 'boss', text: `Your Strikes and Pressures deal ${N.razorHit} more damage.`, catch: `Your Calm cards give ${N.razorCalm} less Calm.` },
];
export const RELIC: Record<string, RelicDef> = Object.fromEntries(RELICS.map((r) => [r.id, r]));
/** A, B ... Z, then AA, BB. */
export const exhibitLetter = (i: number): string => String.fromCharCode(65 + (i % 26)).repeat(1 + Math.floor(i / 26));
