// Exhibits on screen (Dec 22, 2026; data/relics.ts): the row of small objects the hero carries, each with its letter tag and,
// for the counting ones, a red counter. It is a layer of its own over the room and the HTML screens, so it is there in fights,
// on the map and at the stops alike. Also the three a boss leaves on the ground, of which he takes one.
import { exhibitLetter, RELIC } from '../data/relics';
import type { Night } from '../engine/night';
import type { Fight } from '../engine/types';
import { esc } from './util';

/** Every exhibit's own cut-out (art/game/exhibits). Full paths, so the build can put them inside the page. */
export const EXHIBIT_ART: Record<string, string> = {
  'matchbox': 'game/exhibits/matchbox.webp',
  'bent-nail': 'game/exhibits/bent-nail.webp',
  'dice': 'game/exhibits/dice.webp',
  'phone-cord': 'game/exhibits/phone-cord.webp',
  'red-handkerchief': 'game/exhibits/red-handkerchief.webp',
  'broken-glasses': 'game/exhibits/broken-glasses.webp',
  'cigar-tin': 'game/exhibits/cigar-tin.webp',
  'umbrella': 'game/exhibits/umbrella.webp',
  'bus-ticket': 'game/exhibits/bus-ticket.webp',
  'cold-coffee': 'game/exhibits/cold-coffee.webp',
  'key-ring': 'game/exhibits/key-ring.webp',
  'candle-end': 'game/exhibits/candle-end.webp',
  'dog-tag': 'game/exhibits/dog-tag.webp',
  'empty-bottle': 'game/exhibits/empty-bottle.webp',
  'ashtray': 'game/exhibits/ashtray.webp',
  'magnifying-glass': 'game/exhibits/magnifying-glass.webp',
  'black-glove': 'game/exhibits/black-glove.webp',
  'wallet-photo': 'game/exhibits/wallet-photo.webp',
  'pawn-ticket': 'game/exhibits/pawn-ticket.webp',
  'wedding-ring': 'game/exhibits/wedding-ring.webp',
  'handcuffs': 'game/exhibits/handcuffs.webp',
  'spent-bullet': 'game/exhibits/spent-bullet.webp',
  'pipe-wrench': 'game/exhibits/pipe-wrench.webp',
  'marked-ace': 'game/exhibits/marked-ace.webp',
  'sewing-kit': 'game/exhibits/sewing-kit.webp',
  'alarm-clock': 'game/exhibits/alarm-clock.webp',
  'rolled-newspaper': 'game/exhibits/rolled-newspaper.webp',
  'eight-ball': 'game/exhibits/eight-ball.webp',
  'love-letter': 'game/exhibits/love-letter.webp',
  'compass': 'game/exhibits/compass.webp',
  'hotel-key': 'game/exhibits/hotel-key.webp',
  'film-spool': 'game/exhibits/film-spool.webp',
  'leather-belt': 'game/exhibits/leather-belt.webp',
  'chess-knight': 'game/exhibits/chess-knight.webp',
  'firecracker': 'game/exhibits/firecracker.webp',
  'blackthorn': 'game/exhibits/blackthorn.webp',
  'dead-bulb': 'game/exhibits/dead-bulb.webp',
  'dead-mans-shoes': 'game/exhibits/dead-mans-shoes.webp',
  'wanted-poster': 'game/exhibits/wanted-poster.webp',
  'pill-bottle': 'game/exhibits/pill-bottle.webp',
  'straight-razor': 'game/exhibits/straight-razor.webp',
  'gauze': 'game/exhibits/gauze.webp',
  'boxing-gloves': 'game/exhibits/boxing-gloves.webp',
  'brick': 'game/exhibits/brick.webp',
  'toy-car': 'game/exhibits/toy-car.webp',
  'radio': 'game/exhibits/radio.webp',
  'typewriter': 'game/exhibits/typewriter.webp',
  'adding-machine': 'game/exhibits/adding-machine.webp',
  'beer-mug': 'game/exhibits/beer-mug.webp',
  'coffee-pot': 'game/exhibits/coffee-pot.webp',
  'shot-glass': 'game/exhibits/shot-glass.webp',
  'mint-tin': 'game/exhibits/mint-tin.webp',
  'toe-tag': 'game/exhibits/toe-tag.webp',
  'buffalo-nickel': 'game/exhibits/buffalo-nickel.webp',
  'roll-of-bills': 'game/exhibits/roll-of-bills.webp',
  'raffle-ticket': 'game/exhibits/raffle-ticket.webp',
  'black-ledger': 'game/exhibits/black-ledger.webp',
  'bucket': 'game/exhibits/bucket.webp',
  'lockbox': 'game/exhibits/lockbox.webp',
  'class-photo': 'game/exhibits/class-photo.webp',
  'case-envelope': 'game/exhibits/case-envelope.webp',
  'safelight': 'game/exhibits/safelight.webp',
  'developing-tray': 'game/exhibits/developing-tray.webp',
  'film-can': 'game/exhibits/film-can.webp',
  'paper-spike': 'game/exhibits/paper-spike.webp',
  'binder-clip': 'game/exhibits/binder-clip.webp',
  'revolver-cylinder': 'game/exhibits/revolver-cylinder.webp',
  'chapel-cross': 'game/exhibits/chapel-cross.webp',
  'guitar': 'game/exhibits/guitar.webp',
  'little-safe': 'game/exhibits/little-safe.webp',
  'fedora': 'game/exhibits/fedora.webp',
  'smokes': 'game/exhibits/smokes.webp',
  'ether': 'game/exhibits/ether.webp',
  'guest-book': 'game/exhibits/guest-book.webp',
  'sealed-letter': 'game/exhibits/sealed-letter.webp',
  'doctors-bag': 'game/exhibits/doctors-bag.webp',
  'binoculars': 'game/exhibits/binoculars.webp',
  'dagger': 'game/exhibits/dagger.webp',
  'hourglass': 'game/exhibits/hourglass.webp',
  'horseshoe': 'game/exhibits/horseshoe.webp',
  'gramophone': 'game/exhibits/gramophone.webp',
  'domino': 'game/exhibits/domino.webp',
  'teddy-bear': 'game/exhibits/teddy-bear.webp',
  'pearl-necklace': 'game/exhibits/pearl-necklace.webp',
  'mousetrap': 'game/exhibits/mousetrap.webp',
  'street-lamp': 'game/exhibits/street-lamp.webp',
  'perfume': 'game/exhibits/perfume.webp',
  'hand-mirror': 'game/exhibits/hand-mirror.webp',
  'corkscrew': 'game/exhibits/corkscrew.webp',
  'evil-eye': 'game/exhibits/evil-eye.webp',
  'gas-mask': 'game/exhibits/gas-mask.webp',
  'padlock': 'game/exhibits/padlock.webp',
  'scales': 'game/exhibits/scales.webp',
  'briar-pipe': 'game/exhibits/briar-pipe.webp',
  'gavel': 'game/exhibits/gavel.webp',
  'dynamite': 'game/exhibits/dynamite.webp',
  'desk-bell': 'game/exhibits/desk-bell.webp',
  'voodoo-doll': 'game/exhibits/voodoo-doll.webp',
  'skull': 'game/exhibits/skull.webp',
  'suitcase': 'game/exhibits/suitcase.webp',
  // Dec 23, the other four heroes' own
  'metronome': 'game/exhibits/metronome.webp',
  'jump-rope': 'game/exhibits/jump-rope.webp',
  'police-cap': 'game/exhibits/police-cap.webp',
  'gym-whistle': 'game/exhibits/gym-whistle.webp',
  'two-headed-coin': 'game/exhibits/two-headed-coin.webp',
  'inkwell': 'game/exhibits/inkwell.webp',
  'abacus': 'game/exhibits/abacus.webp',
  'life-ring': 'game/exhibits/life-ring.webp',
  'ships-bell': 'game/exhibits/ships-bell.webp',
  'poor-box': 'game/exhibits/poor-box.webp',
  'ice-bucket': 'game/exhibits/ice-bucket.webp',
  'cocktail-shaker': 'game/exhibits/cocktail-shaker.webp',
  'pledge': 'game/exhibits/pledge.webp',
  'wine-cork': 'game/exhibits/wine-cork.webp',
  'moonshine': 'game/exhibits/moonshine.webp',
  'law-book': 'game/exhibits/law-book.webp',
  'rubber-stamp': 'game/exhibits/rubber-stamp.webp',
  'water-pitcher': 'game/exhibits/water-pitcher.webp',
  'wall-clock': 'game/exhibits/wall-clock.webp',
  'briefcase': 'game/exhibits/briefcase.webp',
};
const plainName = (id: string): string => (RELIC[id]?.name ?? id).toUpperCase();
/** The hover note: its letter and name, what it does, the catch, and how far along the count is. */
function noteOf(id: string, i: number, at: number | undefined): string {
  const r = RELIC[id];
  if (!r) return id;
  return `EXHIBIT ${exhibitLetter(i)}: ${plainName(id)}\n${r.text}${r.catch ? ` ${r.catch}` : ''}${r.every ? ` ${at ?? 0} so far.` : ''}`;
}

export type ExhibitSpot = 'fight' | 'grill' | 'map' | 'stop' | 'event' | 'reward';
/** The row. More than ten and they get smaller, more than twenty-four smaller again, so the row never reaches the puppets' feet. */
export function exhibitsHtml(ids: string[], counts: Record<string, number>, spot: ExhibitSpot): string {
  if (!ids.length) return '';
  const size = ids.length <= 10 ? 'big' : ids.length <= 24 ? 'mid' : 'small';
  return `<div class="ex-row at-${spot} ${size}" aria-label="Exhibits">` + ids.map((id, i) => {
    const r = RELIC[id], n = counts[id] ?? 0;
    return `<span class="ex" data-id="${esc(id)}" title="${esc(noteOf(id, i, n))}"><img src="${EXHIBIT_ART[id] ?? ''}" alt="${esc(r?.name ?? id)}"><b>${exhibitLetter(i)}</b>${r?.every ? `<i>${n}</i>` : ''}</span>`;
  }).join('') + '</div>';
}

const BOSS_NAME: Record<string, string> = { coyle: 'COYLE', choirboy: 'THE CHOIRBOY', shaw: 'MICKEY SHAW' };
/** A boss went down: three on the ground, take one. */
export function exhibitPickHtml(n: Night): string {
  const p = n.relicPick;
  if (!p) return '';
  const next = exhibitLetter(n.relics?.length ?? 0);
  return '<div class="ex-pick" role="dialog" aria-label="Take one exhibit">' +
    `<h2>TAKE ONE</h2><p>${BOSS_NAME[p.boss] ?? 'HE'} went down with these on him. Whatever you pick is yours for the rest of the case.</p><div class="ex-three">` +
    p.ids.map((id, i) => {
      const r = RELIC[id]!;
      return `<button class="ex-card" data-act="exhibit" data-id="${esc(id)}" style="rotate:${[-1.6, 0.8, 1.8][i % 3]}deg"><em>EXHIBIT ${next}</em><img src="${EXHIBIT_ART[id] ?? ''}" alt=""><strong>${plainName(id)}</strong><span>${esc(r.text)}</span>${r.catch ? `<span class="catch">${esc(r.catch)}</span>` : ''}</button>`;
    }).join('') + '</div></div>';
}

let layer: HTMLElement | null = null, pick: HTMLElement | null = null, rowHtml = '', pickHtml = '';
/** Draws both layers; each is only touched when it changed, so a hover note or a running pulse stays. */
export function drawExhibits(stage: HTMLElement, n: Night | null, f: Fight | null, spot: ExhibitSpot | null, choose: boolean): void {
  if (!layer) { layer = Object.assign(document.createElement('div'), { id: 'exhibits' }); pick = Object.assign(document.createElement('div'), { id: 'ex-pick' }); }
  if (layer.parentElement !== stage) stage.append(layer, pick!);
  const ids = f?.relics ?? n?.relics ?? [], counts = (f ? f.relicN : n?.relicN) ?? {};
  const html = spot ? exhibitsHtml(ids, counts, spot) : '';
  if (html !== rowHtml) {
    // the ones that are flashing keep flashing through a redraw
    const lit = new Map([...layer.querySelectorAll<HTMLElement>('.ex.pulse')].map((e) => [e.dataset.id!, Number(e.dataset.since)]));
    layer.innerHTML = rowHtml = html;
    for (const [id, since] of lit) flash(id, since);
  }
  const three = choose && n ? exhibitPickHtml(n) : '';
  if (three !== pickHtml) pick!.innerHTML = pickHtml = three;
}
const PULSE = 900;
function flash(id: string, since: number): void {
  const el = layer?.querySelector<HTMLElement>(`.ex[data-id="${id}"]`), left = PULSE - (performance.now() - since);
  if (!el || left <= 0) return;
  el.dataset.since = String(since);
  el.style.setProperty('--since', `${Math.round(left - PULSE)}ms`);
  el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  window.setTimeout(() => { if (el.dataset.since === String(since)) el.classList.remove('pulse'); }, left);
}
/** An exhibit just did its thing: it jumps and glows for a moment. */
export const pulseExhibit = (id: string): void => flash(id, performance.now());
