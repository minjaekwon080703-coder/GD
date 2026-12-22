// The notebook: every event of a fight written out as a line, odds rolls included.
import { TRICKS } from './fxsyms';
import { RELIC } from '../data/relics';
import { CARDS } from '../data/cards';
import { SEALED_FACTS } from '../data/pruitt-night';
import { plainWords } from '../data/simplify';
import type { Event, Fight } from '../engine/types';

export interface Line { kind: 'seed' | 'head' | 'roll' | 'you' | 'hit' | 'good' | 'bad' | 'lie' | 'them' | 'echo'; text: string }

const OUTCOME = { won: 'You won.', knockedOut: 'Knocked out.', escaped: 'He got away.', walked: 'His lawyer came: he walked.', dawn: "Six o'clock. The night is over." };

export function describe(ev: Event, f: Fight): Line | null {
  const who = (key: number) => f.enemies.find((e) => e.key === key)?.name ?? 'He';
  const card = (id: string) => CARDS[id]?.name ?? id;
  switch (ev.t) {
    case 'turn': return { kind: 'head', text: `Turn ${ev.turn}` };
    case 'play': return ev.ghost ? { kind: 'echo', text: `Echo: ${card(ev.id)} plays again` } : { kind: 'you', text: `You play ${card(ev.id)}${ev.up ? ' +' : ''}` };
    case 'dmg': return { kind: 'hit', text: `${who(ev.enemy)} takes ${ev.n}${ev.blocked ? ` (${ev.blocked} blocked by a lie)` : ''}: ${ev.hp} left` };
    case 'beaten': return { kind: 'good', text: ev.cracked ? `${who(ev.enemy)} cracks: caught lying too many times` : `${who(ev.enemy)} is beaten` };
    case 'calm': return { kind: 'you', text: ev.kept ? `${ev.n} Calm carries over` : `Calm +${ev.n} (${ev.total} in all)` };
    case 'status': return { kind: 'good', text: `${who(ev.enemy)} is ${plainWords(ev.s[0]!.toUpperCase() + ev.s.slice(1))} for ${ev.turns} turn${ev.turns === 1 ? '' : 's'}` };
    case 'crack': return ev.now > 0 ? { kind: 'good', text: `${who(ev.enemy)}: Cracking ${ev.now}` } : null;
    case 'onMe': return { kind: 'bad', text: ev.s === 'bleed' ? `You are Bleeding: ${ev.turns}` : `${{ rattled: 'You are Rattled', off: 'You are Off balance', blind: 'You are Blinded', grief: 'Grief' }[ev.s]} for ${ev.turns} turn${ev.turns === 1 ? '' : 's'}` };
    case 'guard': return { kind: 'bad', text: `${who(ev.enemy)}: Guard +${ev.n} (${ev.now} in all)` };
    case 'sig': return { kind: 'bad', text: `${who(ev.enemy)}, ${TRICKS[ev.id][1]}: ${ev.id === 'tithe' ? `gets back ${ev.n}` : ev.id === 'rhythm' ? `jabs back for ${ev.n}` : `stops ${ev.n}`}` };
    case 'enraged': return { kind: 'bad', text: `${who(ev.enemy)}: Edge +${ev.n} (${ev.now} in all)` };
    case 'buff': return { kind: 'you', text: `${ev.what === 'edge' ? 'Edge' : ev.what === 'cool' ? 'Cool' : 'Nerve'} +${ev.n}` };
    case 'lost': return ev.n > 0
      ? { kind: 'bad', text: `${ev.why}: you lose ${ev.n} minute${ev.n === 1 ? '' : 's'}${ev.prevented ? ` (Calm stopped ${ev.prevented})` : ''}` }
      : { kind: 'good', text: `${ev.why}: Calm stops all of it` };
    case 'wound': return { kind: 'bad', text: `${ev.why}: a Wound goes in your deck` };
    case 'burn': return { kind: 'you', text: `${card(ev.id)} is burned (${ev.why})` };
    case 'add': return { kind: 'you', text: `${card(ev.id)} is added to your ${ev.to === 'hand' ? 'hand' : 'discard pile'}` };
    case 'lie': {
      if (ev.what === 'told') return { kind: 'lie', text: `${who(ev.enemy)} tells a lie: ${ev.name}. It blocks the next ${ev.block} damage` };
      if (ev.what === 'cancelled') return { kind: 'good', text: `Caught: ${ev.name} is cancelled${ev.honest === false ? ' (dirty)' : ''}` };
      if (ev.what === 'torn') return { kind: 'good', text: `Caught: ${ev.name} is torn down${ev.honest === false ? ' (dirty)' : ''}` };
      if (ev.what === 'made') return { kind: 'you', text: `${ev.name} is now a lie you can catch` };
      return { kind: 'good', text: 'Every told lie is stripped away' };
    }
    case 'move': return { kind: 'them', text: ev.cancelled ? `${who(ev.enemy)}: ${ev.name} never happens` : `${who(ev.enemy)}: ${ev.name}` };
    case 'roll': return { kind: 'roll', text: `Roll (${ev.what}): ${ev.odds} = ${ev.roll.toFixed(3)} = ${ev.result}` };
    case 'locked': return { kind: 'bad', text: `${ev.uids.length} card${ev.uids.length === 1 ? '' : 's'} in your hand can't be played this turn` };
    case 'echo': return ev.when === 'queued' ? { kind: 'echo', text: `${card(ev.id)} will echo next turn` } : null;
    case 'peek': return { kind: 'you', text: `You see ${who(ev.enemy)}'s next moves` };
    case 'cash': return { kind: ev.n < 0 ? 'bad' : 'good', text: `${ev.why}: ${ev.n < 0 ? '-' : '+'}$${Math.abs(ev.n)}` };
    case 'heat': return ev.n < 0 ? { kind: 'good', text: `${ev.why}: Heat ${ev.n}` } : { kind: 'bad', text: `${ev.why}: Heat +${ev.n}` };
    case 'shakes': return { kind: 'bad', text: `${ev.why}: the shakes. ${ev.n} less Nerve next turn` };
    case 'guilt': return null; // hidden from players (the test panel shows the total)
    case 'joined': return { kind: 'bad', text: `${ev.name} joins the fight` };
    case 'fled': return { kind: 'bad', text: `${who(ev.enemy)} runs off` };
    case 'sat': return { kind: 'good', text: `${who(ev.enemy)} stops swinging and sits down on the kerb` };
    case 'keepsake': return { kind: 'you', text: `You use the ${ev.id}` };
    case 'relic': return { kind: 'you', text: `Exhibit: ${RELIC[ev.id]?.name ?? ev.id}` };
    case 'note': return { kind: 'them', text: ev.text };
    case 'stance': return { kind: 'you', text: ev.s === 'lean' ? 'You lean in.' : ev.s === 'stand' ? 'You stand up.' : 'You sit back.' };
    case 'remember': return { kind: ev.who === 'them' ? 'them' : 'you', text: ev.who === 'them' ? `“${ev.text}”` : ev.text };
    case 'oldSelf': return { kind: 'bad', text: `His old self: “${ev.text}”` };
    case 'cat': return { kind: ev.paid ? 'good' : 'bad', text: ev.paid ? ev.text : `The cat: “${ev.text}”` };
    case 'over': return { kind: 'head', text: OUTCOME[ev.outcome] };
    case 'draw': return ev.reshuffled ? { kind: 'you', text: 'The discard pile is shuffled into a new draw pile' } : null;
    case 'discard': return null;
    case 'switch': return null; // the Chain line says it
    case 'flash': return { kind: 'you', text: ev.face === 'b' ? `You show the badge: prevents ${ev.n}` : `Your street side slips out: ${ev.n} damage` };
    case 'fold': return { kind: 'good', text: `${who(ev.enemy)} ${ev.half ? 'pays half of everything' : 'folds'}` };
    case 'chain': return ev.broke ? null : { kind: 'you', text: `Chain ${ev.n}` };
    case 'clam': return { kind: 'bad', text: `${who(ev.enemy)} clams up: the next lie blocks more` };
    case 'word': return ev.n > 0 ? { kind: 'bad', text: 'Word spreads: a cop is asking questions tonight' } : { kind: 'good', text: 'The word on the street goes quiet' };
    case 'turned': return { kind: 'you', text: `${card(f.hand.find((c) => c.uid === ev.uid)?.id ?? '')} comes back turned over` };
    case 'say': return { kind: ev.who === 'ray' || ev.who === 'nora' || ev.who === 'john' || ev.who === 'pruitt' ? 'you' : 'them', text: `“${ev.text}”` };
    case 'owed': return ev.wiped ? { kind: 'bad', text: `${who(ev.enemy)} settles the account: Owed ${ev.n}` } : { kind: 'you', text: `${who(ev.enemy)} owes ${ev.n}` };
    case 'undertow': return null; // hidden, like Guilt
    case 'drink': return ev.flipped ? { kind: ev.flipped === 'drunk' ? 'bad' : 'good', text: ev.flipped === 'drunk' ? 'The napkins go wet: the hand reads drunk. you hit half again as hard, and so do they' : 'The room stops tilting: the hand reads sober' } : null; // Drink itself is never shown as a number
    case 'noteLeft': return { kind: 'you', text: `${card(ev.id)} is left here as a note for Kessler${ev.n > 1 ? ` (counts as ${ev.n})` : ''}` };
    case 'line': return ev.broke ? null : { kind: 'you', text: ev.open ? `The line: ${ev.steps} step${ev.steps === 1 ? '' : 's'}` : 'The line is closed' };
    case 'fact': { const e = f.enemies.find((x) => x.key === ev.enemy); const x = SEALED_FACTS.find((y) => y.n === ev.n); return { kind: 'good', text: `On the record: “${(e && x?.says[e.def]) ?? x?.crane ?? ''}”` }; }
    case 'set': return { kind: 'you', text: `${card(ev.id)} is set, face-down` };
    case 'sprung': return { kind: 'good', text: `${card(ev.id)} springs on ${who(ev.enemy)}` };
    case 'bay': return ev.back ? { kind: 'good', text: `${card(f.hand.find((c) => c.uid === ev.uid)?.id ?? '')} comes back up` } : { kind: 'bad', text: 'The bay takes a card from your hand' };
  }
}
