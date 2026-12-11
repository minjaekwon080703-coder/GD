// The lighter in his hand (the person, Dec 11: "make it more deliberate, like it moves with the cursor").
// Clicking the lighter takes it off its thread: it opens, lights, and follows the pointer across the table
// with a little lag and a lean in the direction it moves. Held over a card, the flame bends toward it and the
// card's edge starts to brown. Click the card to burn it; click the lighter's empty thread, press Escape or
// right-click to put it back. The game rules don't change: this file only draws.
import { STAGE_W } from './stage';

let el: HTMLElement | null = null;
let want: [number, number] = [70, 60], at: [number, number] = [70, 60], lean = 0, raf = 0, over = false;

const toStage = (x: number, y: number): [number, number] | null => {
  const st = document.getElementById('stage'); if (!st) return null;
  const sr = st.getBoundingClientRect(), k = sr.width / STAGE_W;
  return k ? [(x - sr.left) / k, (y - sr.top) / k] : null;
};
function onMove(e: PointerEvent): void {
  const p = toStage(e.clientX, e.clientY); if (!p) return;
  want = p;
  const card = (e.target as HTMLElement | null)?.closest?.('.f-slot');
  document.querySelectorAll('.f-slot.scorch').forEach((c) => { if (c !== card) c.classList.remove('scorch'); });
  if (card) card.classList.add('scorch');
  over = !!card;
}
function frame(): void {
  if (!el) return;
  const dx = want[0] - at[0], dy = want[1] - at[1];
  at = [at[0] + dx * 0.28, at[1] + dy * 0.28];
  lean += (Math.max(-28, Math.min(28, dx * 0.9)) - lean) * 0.2;
  el.style.translate = `${at[0].toFixed(1)}px ${at[1].toFixed(1)}px`;
  el.style.rotate = `${(lean - 8).toFixed(1)}deg`;
  el.style.setProperty('--bend', `${(-lean * 0.8).toFixed(1)}deg`);
  el.classList.toggle('near', over);
  raf = requestAnimationFrame(frame);
}

/** Keep the held lighter in step with the game: shown while a card is being picked to burn, gone otherwise. */
export function syncHeld(on: boolean, motion: boolean): void {
  const stage = document.getElementById('stage');
  if (!on || !stage) { drop(); return; }
  if (el && el.isConnected) return;
  el = document.createElement('div');
  el.className = `held-lighter${motion ? '' : ' still'}`;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<img class="hl-body" src="game/kit/lighter.webp" alt=""><span class="hl-fire"><img src="game/fx/flame-1.webp" alt=""><img class="f2" src="game/fx/flame-3.webp" alt=""></span><i class="hl-glow"></i>';
  // it starts where it hangs on its thread, then comes to the pointer
  const dock = stage.querySelector<HTMLElement>('button.lighter');
  const r = dock?.getBoundingClientRect(), p = r ? toStage(r.left + r.width / 2, r.top + r.height / 2) : null;
  at = p ?? [70, 60];
  if (lastPointer) want = lastPointer;
  stage.appendChild(el);
  document.documentElement.classList.add('holding');
  window.addEventListener('pointermove', onMove, true);
  cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
}
let lastPointer: [number, number] | null = null;
window.addEventListener('pointermove', (e) => { lastPointer = toStage(e.clientX, e.clientY); }, { passive: true });

/** The lighter goes down onto the card it burns (then the fire takes over). */
export function heldBurn(): void {
  if (!el) return;
  const e = el; el = null;
  e.classList.add('dip');
  window.setTimeout(() => e.remove(), 380);
  stop();
}
function drop(): void {
  if (el) { el.remove(); el = null; }
  stop();
}
function stop(): void {
  cancelAnimationFrame(raf);
  window.removeEventListener('pointermove', onMove, true);
  document.documentElement.classList.remove('holding');
  document.querySelectorAll('.f-slot.scorch').forEach((c) => c.classList.remove('scorch'));
}
