// One BACK in one place, one SETTINGS always in reach (asked Dec 11, 2026).
// Every screen still writes its own BACK button where its board put it; this hides that one and shows a single BACK
// tag in a fixed corner of the stage, which presses the hidden one. The SETTINGS notebook beside it opens the pause
// notebook during a night (which holds settings and quit) or the settings form anywhere else.
// Drafts: ?corner=a (BACK top left, SETTINGS top right), b (BACK bottom left, SETTINGS top right), c (both top left).

export const CORNER_LOOK = (new URLSearchParams(location.search).get('corner') ?? 'a').toLowerCase();
const IS_BACK = /^\s*(?:◂\s*|<\s*|←\s*)?BACK(?:\s+TO\s+[A-Z ]+)?\s*$/;

let box: HTMLElement | null = null, backBtn: HTMLButtonElement | null = null, target: HTMLElement | null = null;

const seen = (el: HTMLElement): boolean => {
  if (!el.getClientRects().length) return false;
  for (let e: HTMLElement | null = el; e; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
  }
  return true;
};

function make(stage: HTMLElement): void {
  document.documentElement.classList.add(`corner-${CORNER_LOOK}`);
  box = document.createElement('div');
  box.id = 'corner';
  box.innerHTML =
    '<button class="cn-back" type="button" aria-label="Back"><span>BACK</span></button>' +
    '<button class="cn-set" type="button" data-act="corner-set" aria-label="Settings, pause and quit"><img src="game/kit/notebook.webp" alt=""><span>SETTINGS</span></button>';
  stage.appendChild(box);
  backBtn = box.querySelector('.cn-back');
  backBtn!.addEventListener('click', (ev) => { ev.stopPropagation(); const t = target; if (t && t.isConnected) t.click(); });
}

/** Look for the screen's own BACK (the topmost one: pop-ups first) and point the corner tag at it. */
export function syncCorner(stage: HTMLElement): void {
  if (!box) make(stage);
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
