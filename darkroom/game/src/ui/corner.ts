// One BACK in one place, one SETTINGS always in reach (asked Dec 11, 2026).
// Every screen still writes its own BACK button where its board put it; this hides that one and shows a single BACK
// tag in a fixed corner of the stage, which presses the hidden one. The SETTINGS notebook beside it opens the pause
// notebook during a night (which holds settings and quit) or the settings form anywhere else.
// Picked Dec 11: BACK bottom left, SETTINGS top right. SETTINGS drafts: ?set=a pocket watch with the night's time,
// b the hero's own Nerve object, c a typed tab on a red pin.

export const SET_LOOK = (new URLSearchParams(location.search).get('set') ?? 'a').toLowerCase();
const NERVE: Record<string, string> = { kessler: 'game/kit/matches.webp', ray: 'game/ray/cylinder.webp', nora: 'game/nora/candle-lit.webp', john: 'game/john/shot-full.webp', pruitt: 'game/pruitt/tin.webp' };
const IS_BACK = /^\s*(?:◂\s*|<\s*|←\s*)?BACK(?:\s+TO\s+[A-Z ]+)?\s*$/;

let box: HTMLElement | null = null, backBtn: HTMLButtonElement | null = null, target: HTMLElement | null = null;

const seen = (el: HTMLElement): boolean => {
  if (!el.getClientRects().length) return false;
  for (let e: HTMLElement | null = el; e; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || (cs.visibility === 'hidden' && !e.classList.contains('back-moved'))) return false;
  }
  return true;
};

function make(stage: HTMLElement): void {
  document.documentElement.classList.add(`set-${SET_LOOK}`);
  box = document.createElement('div');
  box.id = 'corner';
  box.innerHTML =
    '<button class="cn-back" type="button" aria-label="Back"><span>BACK</span></button>' +
    '<button class="cn-set" type="button" data-act="corner-set" aria-label="Settings, pause and quit">' +
    (SET_LOOK === 'a' ? '<img class="w-face" src="game/kit/clock-face.webp" alt=""><img class="w-h" src="game/kit/clock-hour.png" alt=""><img class="w-m" src="game/kit/clock-minute.png" alt=""><i class="w-bow"></i>'
      : SET_LOOK === 'b' ? '<img class="w-obj" src="game/kit/matches.webp" alt="">' : '<i class="w-pin"></i>') +
    '<span>SETTINGS</span></button>';
  stage.appendChild(box);
  backBtn = box.querySelector('.cn-back');
  backBtn!.addEventListener('click', (ev) => { ev.stopPropagation(); const t = target; if (t && t.isConnected) t.click(); });
}

/** Look for the screen's own BACK (the topmost one: pop-ups first) and point the corner tag at it. */
let lastHero = 'kessler', lastMin = 22 * 60;
export function syncCorner(stage: HTMLElement, hero = lastHero, minutes = lastMin): void {
  lastHero = hero; lastMin = minutes;
  if (!box) make(stage);
  // the cursor is the hero's own (html.hero-<id>, corner.css)
  const root = document.documentElement;
  if (!root.classList.contains(`hero-${hero}`)) { for (const c of [...root.classList]) if (c.startsWith('hero-')) root.classList.remove(c); root.classList.add(`hero-${hero}`); }
  // the watch shows the night's own time; the Nerve object is whoever you are playing
  box!.style.setProperty('--hr', `${((minutes / 60) % 12) * 30}deg`); box!.style.setProperty('--mn', `${(minutes % 60) * 6}deg`);
  const obj = box!.querySelector<HTMLImageElement>('.w-obj'), want = NERVE[hero] ?? NERVE.kessler!;
  if (obj && obj.getAttribute('src') !== want) obj.setAttribute('src', want);
  for (const el of stage.querySelectorAll<HTMLElement>('.back-moved')) el.classList.remove('back-moved');
  const all = [...stage.querySelectorAll<HTMLElement>('button, [data-act], a')].filter((el) =>
    !el.closest('#corner') && !el.querySelector('button') && IS_BACK.test(el.textContent ?? '') && seen(el));
  const inVeil = all.filter((el) => el.closest('#veil'));
  const pick = (inVeil.length ? inVeil : all).at(-1) ?? null;
  target = pick;
  for (const el of all) el.classList.add('back-moved');
  box!.classList.toggle('has-back', !!pick);
  // the notebook isn't needed on top of the settings form or the notebook itself, nor while a story line holds the screen
  const veil = stage.querySelector('#veil');
  box!.classList.toggle('in-book', !!veil?.querySelector('.scr-pause'));
}

/** For room.ts: a BACK that isn't in the HTML (the top view over the table). */
export function watchCorner(stage: HTMLElement): void {
  let q = false;
  new MutationObserver(() => { if (q) return; q = true; requestAnimationFrame(() => { q = false; syncCorner(stage); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
