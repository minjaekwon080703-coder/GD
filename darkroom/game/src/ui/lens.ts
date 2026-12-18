/** The magnifier: hold Z and the pointer becomes a loupe. Everything under it is shown bigger, inside a ring;
 *  the rest of the screen goes dim. Let go and it is gone, so it never sits over anything. Always on (Dec 18: the settings row is gone; the first night teaches it). */
const ZOOM = 2.2, R = 290; // circle radius in stage px (130, then 200; Dec 18 playtest: bigger again)

export function installLens(stage: HTMLElement): void {
  const ring = document.createElement('div');
  ring.id = 'lens';
  document.body.appendChild(ring);
  let on = false, mx = -1, my = -1, base: DOMRect | null = null;

  const place = (): void => {
    if (!on || !base) return;
    const s = base.width / 1280;
    const px = (mx - base.left) / s, py = (my - base.top) / s;     // the stage point under the pointer
    stage.style.scale = String(ZOOM);
    stage.style.translate = `${(-(ZOOM - 1) * s * px).toFixed(1)}px ${(-(ZOOM - 1) * s * py).toFixed(1)}px`;
    ring.style.setProperty('--x', `${mx}px`); ring.style.setProperty('--y', `${my}px`); ring.style.setProperty('--r', `${R}px`);
  };
  const start = (): void => {
    if (on || stage.classList.contains('lens-off') || mx < 0) return;
    base = stage.getBoundingClientRect();
    on = true; ring.classList.add('on'); document.documentElement.classList.add('lensing');
    place();
  };
  const stop = (): void => {
    if (!on) return;
    on = false; base = null; ring.classList.remove('on'); document.documentElement.classList.remove('lensing');
    stage.style.scale = ''; stage.style.translate = '';
  };
  window.addEventListener('mousemove', (ev) => { mx = ev.clientX; my = ev.clientY; place(); });
  window.addEventListener('keydown', (ev) => {
    if (ev.key !== 'z' && ev.key !== 'Z') return;
    const t = ev.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    start();
  });
  window.addEventListener('keyup', (ev) => { if (ev.key === 'z' || ev.key === 'Z') stop(); });
  window.addEventListener('blur', stop);
  window.addEventListener('resize', stop);
}
