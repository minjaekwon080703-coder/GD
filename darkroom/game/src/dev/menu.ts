// The fight test menu: pick any opponent, the hour, the loop and your deck, then fight.
// It only draws buttons; the screen code (src/ui/app.ts) acts on the clicks.
import { ALL_CARDS, CARDS, kesslerDeck } from '../data/cards';
import { ENCOUNTERS, ENEMIES, NOBODIES } from '../data/enemies';
import { looseCardHtml } from '../ui/card';
import { esc, label, sc } from '../ui/util';

export interface DevSetup {
  encounter: string; late: boolean; loop: number; ambush: boolean;
  warned: boolean; gossip: boolean; memories: boolean;
  deck: { id: string; up?: boolean }[];
  /** In the deck builder: add upgraded copies. */
  addUp: boolean;
}
export const newDevSetup = (): DevSetup => ({
  encounter: 'dock-thug', late: false, loop: 1, ambush: false, warned: false, gossip: false, memories: false,
  deck: kesslerDeck().map((id) => ({ id })), addUp: false,
});

export const ENCOUNTER_ORDER = ['dock-thug', 'hired-muscle', 'pickpocket', 'knife-man', 'crooked-cop', 'corner-boys', 'cop-and-thug', 'deacons-men', 'moreau', 'vivian', 'whitcomb', 'deacon', 'deacon-back', 'nobody-1', 'choirboy', 'washed-up-boxer', 'shutterbug', 'card-sharp', 'the-tail', 'vice-sergeant', 'cleaner', 'torch', 'collector', 'doorman', 'watchman', 'tall-man', 'dog-man', 'bookie', 'bagman', 'powder-man', 'fence', 'preacher', 'list-man', 'temperance', 'big-spender', 'bounty-man', 'bottle-man', 'seen-twice', 'heckler', 'windmill', 'loudmouth', 'process-server', 'old-client', 'russo', 'bogus-cop', 'ia-man', 'sergeant', 'palooka', 'deadbeat', 'old-money', 'card-table', 'rival-books', 'wet-coat', 'pair-knife-pick', 'pair-boxer-boy', 'pair-sharp-thug', 'pair-cop-press', 'pair-thugs'];
export const LOOPS = [1, 2, 3, 5, 7];

const opts = (act: string, options: (number | string)[], current: number | string, names?: string[]): string =>
  options.map((n, i) => `<span class="btnwrap"><button class="pbtn tiny ${n === current ? 'on' : 'off'}" data-act="${act}" data-n="${n}">${names ? names[i] : n}</button></span>`).join('');
const onOff = (act: string, v: boolean): string => opts(act, [0, 1], v ? 1 : 0, ['OFF', 'ON']);

export function devMenuHtml(d: DevSetup, seedText: string, settings: { nerve: number; draw: number }): string {
  const enc = ENCOUNTERS[d.encounter]!, table = enc.kind === 'interrogation';
  const up = d.deck.filter((c) => c.up).length;
  return `<div class="screen dev">${sc('headline', 60, 34, -2, 'TEST A FIGHT')}` +
    '<div class="sheet" style="left:60px;top:118px;width:560px;rotate:-.3deg"><h4>WHO</h4><div class="devgrid">' +
    ENCOUNTER_ORDER.map((id) => `<span class="btnwrap"><button class="pbtn ${id === d.encounter || (id === 'nobody-1' && d.encounter.startsWith('nobody-')) ? 'on' : 'off'}" data-act="dev-enc" data-id="${id}">${label(id === 'cop-and-thug' ? 'Cop and thug' : id === 'deacon' ? 'Deacon, chapel' : id === 'deacon-back' ? 'Deacon, back room' : id === 'nobody-1' ? 'The nobody' : ENCOUNTERS[id]!.name)}</button></span>`).join('') +
    '</div></div>' +

    '<div class="sheet" style="left:650px;top:104px;width:570px;rotate:.4deg"><h4>WHEN AND HOW</h4>' +
    (d.encounter.startsWith('nobody-') ? `<div class="row"><span class="what">Which nobody (a new game picks one)</span>${opts('dev-nob', [1, 2, 3, 4, 5], Number(d.encounter.slice(7)), NOBODIES.map((id) => ENEMIES[id]!.name.replace(/^An? /, '').replace('dock-gang man', 'dock').replace('beat cop', 'cop').replace('cab driver', 'cab').toUpperCase()))}</div>` : '') +
    `<div class="row"><span class="what">The hour</span>${opts('dev-late', [0, 1], d.late ? 1 : 0, ['BEFORE 1 AM', 'AFTER 1 AM'])}</div>` +
    `<div class="row"><span class="what">Loop (each one after the first: +10%)</span>${opts('dev-loop', LOOPS, d.loop)}</div>` +
    (table
      ? `<div class="row"><span class="what">He was warned (+25%, a lie already told)</span>${onOff('dev-warned', d.warned)}</div>` +
        `<div class="row"><span class="what">Pub gossip (see his first two moves)</span>${onOff('dev-gossip', d.gossip)}</div>` +
        `<div class="row"><span class="what">Bring both memory cards</span>${onOff('dev-mem', d.memories)}</div>`
      : `<div class="row"><span class="what">Ambush (they act first)</span>${onOff('dev-ambush', d.ambush)}</div>`) +
    `<div class="row"><span class="what">Nerve each turn</span>${opts('set-nerve', [3, 4], settings.nerve)}</div>` +
    `<div class="row"><span class="what">Cards drawn each turn</span>${opts('set-draw', [5, 6], settings.draw)}</div>` +
    `<div class="row"><span class="what">Seed (empty = random)</span><input class="seedbox" id="seedbox" type="text" inputmode="numeric" maxlength="10" value="${esc(seedText)}" placeholder="random"></div>` +
    '<div class="fine">The same seed, deck and choices give the same fight, every time.</div></div>' +

    '<div class="sheet" style="left:60px;top:430px;width:560px;rotate:.3deg"><h4>YOUR DECK</h4>' +
    `<div class="row"><span class="what">${d.deck.length} cards${up ? `, ${up} upgraded` : ''}</span>` +
    '<span class="btnwrap"><button class="pbtn tiny" data-act="open" data-what="deckbuilder">CHANGE THE DECK</button></span>' +
    '<span class="btnwrap"><button class="pbtn tiny off" data-act="dev-reset">STARTING DECK</button></span></div>' +
    '<div class="fine">You also carry the lighter and $20.</div></div>' +

    '<div class="rowbtns" style="left:700px;top:520px"><span class="btnwrap"><button class="pbtn big" data-act="fight">FIGHT</button></span>' +
    '<span class="btnwrap"><button class="pbtn" data-act="open" data-what="panel">SETTINGS</button></span>' +
    '<span class="btnwrap"><button class="pbtn" data-act="open" data-what="help">HOW TO PLAY</button></span>' +
    '<span class="btnwrap"><button class="pbtn off" data-act="title">TITLE</button></span></div>' +
    sc('note bt', 700, 596, -1, 'THE NIGHT MAP COMES IN THE NEXT MILESTONE') + '</div>';
}

const GROUPS: [string, (id: string) => boolean][] = [
  ['STARTING CARDS', (id) => CARDS[id]!.paper === 'starter'],
  ['STREET', (id) => CARDS[id]!.paper !== 'starter' && CARDS[id]!.side === 'street'],
  ['INTERROGATION', (id) => CARDS[id]!.paper !== 'starter' && CARDS[id]!.side === 'interrogation' && CARDS[id]!.family !== 'memory'],
  ['BOTH', (id) => CARDS[id]!.paper !== 'starter' && CARDS[id]!.side === 'both' && CARDS[id]!.family !== 'junk'],
  ['JUNK AND MEMORY', (id) => CARDS[id]!.family === 'junk' || CARDS[id]!.family === 'memory'],
];

/** Every card in the game. Click one to add a copy; the dark tab under it takes one out. */
export function deckBuilderHtml(d: DevSetup): string {
  const count: Record<string, number> = {};
  for (const c of d.deck) count[c.id] = (count[c.id] ?? 0) + 1;
  const ids = ALL_CARDS.map((c) => c.id);
  let seed = 200;
  const body = GROUPS.map(([title, test]) => {
    const list = ids.filter(test);
    return `<h4>${title} <span class="f-ts">[${list.length}]</span></h4><div class="pilegrid">` + list.map((id) =>
      `<div class="minislot pick"><button class="addcard" data-act="dev-add" data-id="${id}" aria-label="Add ${esc(CARDS[id]!.name)}">${looseCardHtml(id, seed++, d.addUp)}</button>` +
      (count[id] ? `<span class="count">x${count[id]}</span><button class="dropcard" data-act="dev-drop" data-id="${id}">TAKE ONE OUT</button>` : '') + '</div>').join('') + '</div>';
  }).join('');
  return `<div class="pop" style="width:1040px"><h3>YOUR DECK <span class="f-ts">[${d.deck.length}]</span></h3>` +
    `<div class="row"><span class="what">Click a card to add a copy.</span><span>Add upgraded copies</span>${onOff('dev-up', d.addUp)}` +
    '<span class="btnwrap"><button class="pbtn tiny" data-act="dev-art">EVERY CARD WITH ART</button></span>' +
    '<span class="btnwrap"><button class="pbtn tiny off" data-act="dev-reset">STARTING DECK</button></span></div>' +
    `<div class="body">${body}</div><div class="foot"><span>Decks made here are only for this test menu.</span><span class="btnwrap"><button class="pbtn" data-act="close">DONE</button></span></div></div>`;
}
