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

  stage.addEventListener('mouseover', (ev) => {
    const el = (ev.target as HTMLElement).closest<HTMLElement>('[title], [data-tip]');
    if (el === on) return;
    hide();
    if (!el || !stage.contains(el)) return;
    const words = el.title || el.dataset.tip || '';
    if (!words) return;
    el.dataset.tip = words; el.removeAttribute('title');   // no browser box on top of ours
    on = el;
    if (!tip.isConnected) stage.appendChild(tip);
    text.textContent = words;
    place(ev);
    timer = window.setTimeout(() => tip.classList.add('up'), 600);   // a short rest on the thing first (the person found 120 ms too quick)
  });
  stage.addEventListener('mousemove', (ev) => { if (on && !anchored) place(ev); });
  stage.addEventListener('mouseleave', hide);
  stage.addEventListener('mousedown', hide);
  // the stage is redrawn often: a note whose owner has gone goes with it
  new MutationObserver(() => { if (on && !on.isConnected) hide(); if (!tip.isConnected && on) stage.appendChild(tip); }).observe(stage, { childList: true });
}
