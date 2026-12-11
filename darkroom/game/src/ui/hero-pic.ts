// One piece of a hero's puppet atlas (hero-pz.ts) as a sized element: the first-person hands, the map pin and the
// select-screen photo show the hero's own pieces instead of Kessler's.
import { HERO_PZ } from './hero-pz';

/** `<i>` showing `piece` of `hero`'s atlas, scaled to fit boxW x boxH; '' when the hero has no atlas. */
export function pzPic(hero: string, piece: string, boxW: number, boxH: number, cls = '', style = ''): string {
  const a = HERO_PZ[hero], r = a?.p[piece];
  if (!a || !r) return '';
  const [x, y, w, h] = r, s = Math.min(boxW / w, boxH / h), f = (v: number): string => (+v.toFixed(2)).toString();
  return `<i class="${cls}" aria-hidden="true" style="${style}display:block;width:${f(w * s)}px;height:${f(h * s)}px;` +
    `background:url(${a.url}) ${f(-x * s)}px ${f(-y * s)}px / ${f(a.w * s)}px ${f(a.h * s)}px no-repeat"></i>`;
}

/** Pieces of `hero`'s puppet as they sit on the rig (e.g. sleeve + fist), scaled to `height` CSS px tall and turned upside
 *  down (an arm hangs down on the rig; seen from your own eyes it reaches up). '' when the hero has no atlas. */
export function pzArm(hero: string, pieces: string[], height: number, cls = ''): string {
  const a = HERO_PZ[hero];
  if (!a || pieces.some((n) => !a.r[n] || !a.p[n])) return '';
  const b = bbox(a.r, pieces), s = height / b.h, f = (v: number): string => (+v.toFixed(2)).toString();
  const kids = pieces.map((n) => {
    const [rx, ry, rw, rh] = a.r[n]!, [x, y, w, h] = a.p[n]!;
    return `<i style="position:absolute;left:${f((b.x + b.w - rx - rw) * s)}px;top:${f((b.y + b.h - ry - rh) * s)}px;width:${f(rw * s)}px;height:${f(rh * s)}px;` +
      `background:url(${a.url}) ${f(-x * rw / w * s)}px ${f(-y * rh / h * s)}px / ${f(a.w * rw / w * s)}px ${f(a.h * rh / h * s)}px no-repeat;rotate:180deg"></i>`;
  }).join('');
  return `<i class="${cls}" aria-hidden="true" style="display:block;width:${f(b.w * s)}px;height:${f(height)}px">${kids}</i>`;
}

function bbox(r: Record<string, [number, number, number, number]>, pieces: string[]): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of pieces) { const [x, y, w, h] = r[n]!; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

const atlasImg = new Map<string, Promise<HTMLImageElement>>();
/** The same pieces drawn on a canvas (2 px per rig px), for the 3D room; `up` turns it upside down like pzArm.
 *  Resolves once the atlas has loaded; null when the hero has no atlas. */
export async function pzCanvas(hero: string, pieces: string[], up = false): Promise<HTMLCanvasElement | null> {
  const a = HERO_PZ[hero];
  if (!a || pieces.some((n) => !a.r[n] || !a.p[n])) return null;
  let img = atlasImg.get(a.url);
  if (!img) {
    img = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = a.url; });
    atlasImg.set(a.url, img);
  }
  const im = await img, k = im.naturalWidth / a.w, b = bbox(a.r, pieces), S = 2;
  const c = document.createElement('canvas'); c.width = Math.ceil(b.w * S); c.height = Math.ceil(b.h * S);
  const g = c.getContext('2d')!;
  if (up) { g.translate(c.width, c.height); g.rotate(Math.PI); }
  for (const n of pieces) {
    const [rx, ry, rw, rh] = a.r[n]!, [x, y, w, h] = a.p[n]!;
    g.drawImage(im, x * k, y * k, w * k, h * k, (rx - b.x) * S, (ry - b.y) * S, rw * S, rh * S);
  }
  return c;
}
