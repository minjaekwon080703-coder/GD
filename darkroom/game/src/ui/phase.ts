// Dec 18 (the person: "bosses had second phases? they weren't apparent enough"): when a boss or a suspect drops to
// half and changes gear (EnemyDef.phase2), the fight stops for a cut-in: black bars, a red flash, a stamp, his name
// and his line typed out, and the new moves he'll use. Click or Enter to go on. Only draws.
import * as audio from './audio';
import { typeNew } from './typer';
import { esc } from './util';

let el: HTMLElement | null = null;
let after: (() => void) | null = null;

export function playPhase(name: string, line: string, moves: string[], she: boolean, done: () => void): void {
  const stage = document.getElementById('stage');
  if (!stage) { done(); return; }
  el?.remove();
  el = document.createElement('div');
  el.id = 'phase-cut';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `${name} changes gear`);
  el.innerHTML =
    '<div class="pc-bar top"></div><div class="pc-bar bot"></div><i class="pc-flash"></i>' +
    `<div class="pc-stamp">[SECOND WIND]</div>` +
    `<div class="pc-name">${esc(name.toUpperCase())}</div>` +
    `<p class="pc-line"><span class="ty" data-voice="them">${esc(line)}</span></p>` +
    `<div class="pc-moves"><b>${she ? 'HER' : 'HIS'} MOVES NOW</b>${moves.map((m) => `<span>${esc(m)}</span>`).join('')}</div>` +
    '<div class="pc-more">[CLICK TO GO ON]</div>';
  stage.appendChild(el);
  after = done;
  el.addEventListener('click', (e) => { e.stopPropagation(); close(); });
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  window.addEventListener('keydown', onKey, true);
  audio.sfx('stamp');
  typeNew(el, 1);
}
function onKey(e: KeyboardEvent): void {
  if (!el || !el.isConnected) { close(); return; }
  e.stopImmediatePropagation();
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); close(); }
}
function close(): void {
  window.removeEventListener('keydown', onKey, true);
  const x = el; el = null;
  if (x) { x.classList.add('out'); window.setTimeout(() => x.remove(), 350); }
  const f = after; after = null; f?.();
}
