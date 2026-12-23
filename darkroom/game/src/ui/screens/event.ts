// A random event (Dec 22): one photograph pinned over the street, a few typed lines, and two or three choices that
// show what they cost and give before you pick. The rules are in engine/night.ts (takeEvent), the lines in data/events.ts.
import { CARDS } from '../../data/cards';
import { dirtyTag, eventOf, EVENTS, type EventChoice } from '../../data/events';
import { RELICS } from '../../data/relics';
import { HEAT5, heat5For } from '../../data/simplify';
import { eventBlocked, eventCards, eventChoices, relicsToFind, wounds, type Mode, type Night } from '../../engine/night';
import { placeArt, placeOf } from '../backdrops';
import { looseCardHtml } from '../card';
import { btn, type NightUi } from '../night';
import { typedHtml } from '../typer';
import { esc, label, sc, stampTime } from '../util';

type EventMode = Extract<Mode, { m: 'event' }>;

const PICK_TITLE = { remove: 'TAKE OUT', upgrade: 'UPGRADE', copy: 'COPY', trade: 'GIVE UP' } as const;
/** What a choice with an exhibit gives: cash instead once he has found them all. */
const relicText = (n: Night): string => (relicsToFind(n) ? 'A random exhibit' : `+$${EVENTS.relicCash}`);
/** What the exhibit he just got does, and its catch. */
function exhibitLine(m: EventMode): string {
  const r = RELICS.find((x) => m.got?.includes(`EXHIBIT: ${x.name.toUpperCase()}`));
  return r ? `<p class="ev-text ev-does">${esc(r.text)}</p>` : '';
}
const stamp = (text: string, cls = ''): string => `<b class="ev-tag ${cls}">${esc(text)}</b>`;

function choiceHtml(n: Night, c: EventChoice, i: number): string {
  const why = eventBlocked(n, c), minutes = c.minutes ?? EVENTS.minutes;
  const tags = (c.cost ? stamp(`$${c.cost}`, 'cost') : '') + stamp(minutes ? `${minutes} min` : 'No time') + (c.dirty ? stamp(dirtyTag(n.run.hero, c.dirty), 'dirty') : '');
  return `<button class="ev-pick${why ? ' off' : ''}" data-act="ev-pick" data-i="${i}"${why ? ' aria-disabled="true"' : ''}${c.dirty && (n.run.hero ?? 'kessler') === 'kessler' ? ' title="Dirty: it works, and it weighs on you."' : ''}>` +
    `<span class="ev-word">${label(c.label)}</span><span class="ev-tags">${tags}</span>` +
    `<span class="ev-text">${esc(c.text.replace('[RELIC]', relicText(n)))}${why ? ` <i>${esc(why)}.</i>` : ''}</span></button>`;
}

function pickHtml(n: Night, c: EventChoice, uids: number[]): string {
  const what = c.pick!.what, count = c.pick!.count, full = uids.length === count;
  const cards = eventCards(n, what);
  return '<div class="ev-shade"></div><div class="sheet ev-cards">' +
    `<div class="ev-cardhead"><span class="ev-word">${PICK_TITLE[what]} ${count === 1 ? 'WHICH CARD' : 'WHICH TWO CARDS'}</span>${btn('ev-back', 'NEVER MIND')}` +
    `${btn('ev-go', what === 'upgrade' ? 'UPGRADE' : what === 'copy' ? 'COPY IT' : what === 'trade' ? 'TRADE IT' : count === 1 ? 'TAKE IT OUT' : 'TAKE THEM OUT', full ? '' : ' aria-disabled="true"', full ? 'on' : 'off')}</div>` +
    `<div class="body pilegrid">${cards.map((x, k) => `<button class="ev-card${uids.includes(x.uid) ? ' on' : ''}" data-act="ev-card" data-uid="${x.uid}" aria-pressed="${uids.includes(x.uid)}" aria-label="${esc(CARDS[x.id]!.name)}">${looseCardHtml(x.id, 40 + k, !!x.up || what === 'upgrade')}</button>`).join('')}</div></div>`;
}

export function eventHtml(n: Night, m: EventMode, u: NightUi): string {
  const e = eventOf(m.id, n.run.hero), art = placeArt(placeOf(n)), choices = eventChoices(n, m), done = m.done !== undefined;
  const open = !done && u.ev ? choices[u.ev.i] : undefined;
  const state = `CASH <b>[$${n.cash}]</b>`;
  return `<div class="screen scr-event" data-event="${e.id}">` +
    `<img class="ev-sky" src="${art.sky}" alt=""><img class="ev-place" src="${art.place}" alt=""><img class="ev-ground" src="${art.ground}" alt=""><div class="ev-dark"></div>` +
    sc(`headline${e.name.length > 16 ? ' long' : ''}`, 56, 34, -1.6, label(e.name)) +
    sc('note bt', 650, 40, 1, `<b>${esc(stampTime(22 * 60 + n.clock))}</b>`) + sc('note bt cash', 772, 40, -1, state) +
    sc('note bt', 905, 40, 1, `HEAT <b>[${n.heat} OF ${heat5For(n.run.hero) ? HEAT5.max : 10}]</b>`) + (wounds(n).length ? sc('note bt lie', 1040, 40, -1, `WOUNDS <b>[${wounds(n).length}]</b>`) : '') +
    `<div class="ev-photo"><img src="game/events/${e.id}.webp" alt=""><span class="pin"></span></div>` +
    '<div class="sheet ev-sheet">' +
    (done
      ? `<p class="ev-story">${typedHtml(m.done!)}</p>${m.got?.length ? `<div class="ev-got">${m.got.map((g) => stamp(g)).join('')}</div>` : ''}${exhibitLine(m)}<div class="ev-foot">${btn('n-leave', 'WALK ON', '', 'big')}</div>`
      : `<p class="ev-story">${typedHtml(m.back ? e.back! : e.text)}</p>${choices.map((c, i) => choiceHtml(n, c, i)).join('')}`) +
    '</div>' + (open?.pick ? pickHtml(n, open, u.ev!.uids) : '') + '</div>';
}
