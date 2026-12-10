/** Hover notes: anything with a title shows it on a torn scrap of paper inside the stage instead of the browser's plain box. */
export function installTips(stage: HTMLElement): void {
  const tip = document.createElement('div');
  tip.id = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.innerHTML = '<div class="rim"></div><div class="pg"><span></span></div>' +
    '<div class="lens"><div class="zoom"><span></span></div></div><img class="mag" src="game/kit/magnifier.webp" alt="">';
  const text = tip.querySelector<HTMLElement>('.pg span')!, zoomText = tip.querySelector<HTMLElement>('.zoom span')!;
  const lens = tip.querySelector<HTMLElement>('.lens')!, zoom = tip.querySelector<HTMLElement>('.zoom')!, mag = tip.querySelector<HTMLElement>('.mag')!;
  // the magnifier photo (art/game/kit/magnifier.webp, 520 x 258) is shown mirrored, so its handle runs off to the right
  const MAG = { w: 520, h: 258, cx: 520 - 403.4, cy: 115.6, r: 101.4, s: 0.4, zoom: 1.7 };
  const lay = () => {
    const w = tip.offsetWidth, h = tip.offsetHeight, r = MAG.r * MAG.s;
    const cx = w * 0.66, cy = Math.min(h - r * 0.4, Math.max(r * 0.75, h * 0.48));   // the lens lies over the words, its handle off to the right
    lens.style.cssText = `left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px`;
    zoom.style.cssText = `width:${w}px;height:${h}px;left:${-(cx - r)}px;top:${-(cy - r)}px;transform-origin:${cx}px ${cy}px;transform:scale(${MAG.zoom})`;
    mag.style.cssText = `width:${MAG.w * MAG.s}px;left:${cx - MAG.cx * MAG.s}px;top:${cy - MAG.cy * MAG.s}px`;
  };
  let on: HTMLElement | null = null, timer = 0;

  const scale = () => stage.getBoundingClientRect().width / 1280 || 1;
  const hide = () => { window.clearTimeout(timer); tip.classList.remove('up'); if (on && on.dataset.tip !== undefined) on.title = on.dataset.tip; on = null; };
  const place = (ev: MouseEvent) => {
    const r = stage.getBoundingClientRect(), s = scale();
    const x = (ev.clientX - r.left) / s, y = (ev.clientY - r.top) / s;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const left = Math.min(1280 - w - 8, Math.max(8, x + 18)), top = y + 22 + h > 712 ? Math.max(8, y - h - 14) : y + 22;
    tip.style.left = `${left}px`; tip.style.top = `${top}px`;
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
    text.textContent = words; zoomText.textContent = words;
    lay();
    place(ev);
    timer = window.setTimeout(() => tip.classList.add('up'), 120);
  });
  stage.addEventListener('mousemove', (ev) => { if (on) place(ev); });
  stage.addEventListener('mouseleave', hide);
  stage.addEventListener('mousedown', hide);
  // the stage is redrawn often: a note whose owner has gone goes with it
  new MutationObserver(() => { if (on && !on.isConnected) hide(); if (!tip.isConnected && on) stage.appendChild(tip); }).observe(stage, { childList: true });
}
