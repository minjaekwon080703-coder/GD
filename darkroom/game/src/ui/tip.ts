/** Hover notes: anything with a title shows it on a torn scrap of paper inside the stage instead of the browser's plain box. */
export function installTips(stage: HTMLElement): void {
  const tip = document.createElement('div');
  tip.id = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.innerHTML = '<div class="rim"></div><div class="pg"><span></span></div>';
  const text = tip.querySelector('span')!;
  let on: HTMLElement | null = null, timer = 0;

  const scale = () => stage.getBoundingClientRect().width / 1280 || 1;
  const hide = () => { window.clearTimeout(timer); tip.classList.remove('up'); if (on && on.dataset.tip !== undefined) on.title = on.dataset.tip; on = null; };
  // The note sits beside what you point at, never on top of it: right of it if there is room, else left,
  // else below or above. Very large things (a whole puppet, a backdrop) fall back to following the pointer.
  let anchored = false;
  const place = (ev: MouseEvent) => {
    const r = stage.getBoundingClientRect(), s = scale();
    const w = tip.offsetWidth, h = tip.offsetHeight, gap = 38, pad = 20;
    const clampX = (x: number) => Math.min(1280 - w - pad, Math.max(pad, x)), clampY = (y: number) => Math.min(720 - h - pad, Math.max(pad, y));
    const b = on?.getBoundingClientRect();
    if (b && b.width / s < 520 && b.height / s < 420) {
      const L = (b.left - r.left) / s, T = (b.top - r.top) / s, R = L + b.width / s, B = T + b.height / s;
      let x: number, y: number;
      if (R + gap + w <= 1280 - pad) { x = R + gap; y = clampY(T + (B - T) / 2 - h / 2); }
      else if (L - gap - w >= pad) { x = L - gap - w; y = clampY(T + (B - T) / 2 - h / 2); }
      else if (B + gap + h <= 720 - pad) { x = clampX(L + (R - L) / 2 - w / 2); y = B + gap; }
      else { x = clampX(L + (R - L) / 2 - w / 2); y = Math.max(pad, T - gap - h); }
      tip.style.left = `${x}px`; tip.style.top = `${y}px`; anchored = true; return;
    }
    anchored = false;
    const x = (ev.clientX - r.left) / s, y = (ev.clientY - r.top) / s;
    tip.style.left = `${clampX(x + 24)}px`; tip.style.top = `${y + 28 + h > 720 - pad ? Math.max(pad, y - h - 20) : y + 28}px`;
  };

  const WAIT = 600;   // ms of resting on a thing before its note shows (the person picked 0.6 s, Dec 11)
  let lastX = 0, lastY = 0, quiet: HTMLElement | null = null;   // a clicked thing stays quiet until the pointer leaves it
  const words = (el: HTMLElement): string => el.title || el.dataset.tip || '';
  const point = (el: HTMLElement | null, ev: MouseEvent): void => {
    if (el === on) return;
    if (el && el === quiet) return;
    quiet = null;
    // the screen is redrawn while you rest on something: the same note on the new copy keeps its wait (or stays up)
    if (el && on && !on.isConnected && words(el) === (on.dataset.tip ?? '')) {
      el.dataset.tip = words(el); el.removeAttribute('title'); on = el; place(ev); return;
    }
    hide();
    if (!el || !stage.contains(el)) return;
    const w = words(el);
    if (!w) return;
    el.dataset.tip = w; el.removeAttribute('title');   // no browser box on top of ours
    on = el;
    if (!tip.isConnected) stage.appendChild(tip);
    text.textContent = w;
    place(ev);
    timer = window.setTimeout(() => tip.classList.add('up'), WAIT);
  };
  const under = (t: EventTarget | null): HTMLElement | null => (t instanceof HTMLElement ? t.closest<HTMLElement>('[title], [data-tip]') : null);
  stage.addEventListener('mouseover', (ev) => point(under(ev.target), ev));
  // mouseover is missed when the thing under a still pointer is redrawn, so a move checks again
  stage.addEventListener('mousemove', (ev) => { lastX = ev.clientX; lastY = ev.clientY; point(under(ev.target), ev); if (on && !anchored) place(ev); });
  stage.addEventListener('mouseleave', hide);
  stage.addEventListener('mousedown', () => { quiet = on; hide(); });
  // the stage is redrawn often: a note whose owner has gone goes with it
  new MutationObserver(() => {
    if (on && !on.isConnected) {
      const el = under(document.elementFromPoint(lastX, lastY));
      if (el && words(el) === (on.dataset.tip ?? '')) { el.dataset.tip = words(el); el.removeAttribute('title'); on = el; }
      else hide();
    }
    if (!tip.isConnected && on) stage.appendChild(tip);
  }).observe(stage, { childList: true, subtree: true });
}
