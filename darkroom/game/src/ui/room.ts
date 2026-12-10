// The 3D table room (UI overhaul, phase 1). Turned on with ?room in the address.
// Kessler looks down at a real table. The night map is laid on it as a board; every stop is a flat
// paper cutout (a print on a pin), the stops you can walk to stand up off the board. One lamp on the
// right throws a cone of warm light; its red bulb flashes for short moments, more often and brighter
// as hidden Guilt grows (none at zero).
//
// The map is not rebuilt here: night.ts still writes it as HTML. This file reads that HTML (where each
// pin, thread and tag sits on the 1280 x 720 map) and mirrors it into the room, then lays invisible
// hit boxes over the cutouts so clicks and hover notes still go to the real buttons.
import * as THREE from 'three';

// The 3D room is the game now; ?flat shows the old flat screens (for comparison and slow machines).
const ON = !/[?&]flat\b/.test(window.location.search);
export const roomOn = (): boolean => ON;

// map pixels to table units: 100 px of the old flat map = 1 unit; the board covers x 300..1000, y -10..690
const PX = 100, CX = 650, CY = 340, BOARD = 7, BX = 0.9;   // BX: the board sits right of centre, leaving the left of the table for your things
const wx = (px: number): number => (px - CX) / PX + BX;
const wz = (py: number): number => (py - CY) / PX;

const loader = new THREE.TextureLoader();
const images = new Map<string, Promise<HTMLImageElement>>();
function image(src: string): Promise<HTMLImageElement> {
  let p = images.get(src);
  if (!p) {
    p = new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(im); im.src = src; });
    images.set(src, p);
  }
  return p;
}
/** Set when something changed that needs drawing again (a texture arrived, the map was rebuilt). */
let dirty = true;
function tex(src: string, repeat?: [number, number]): THREE.Texture {
  const t = loader.load(src, () => { dirty = true; });
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const canvasTex = (c: HTMLCanvasElement): THREE.CanvasTexture => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** A flat cutout: a plane with a picture that has see-through edges, casting a shadow. */
function cutout(map: THREE.Texture, w: number, h: number, opts: { emissive?: number } = {}): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.4, roughness: 0.92, metalness: 0, side: THREE.DoubleSide,
    ...(opts.emissive ? { emissive: new THREE.Color(opts.emissive), emissiveIntensity: 0 } : {}) }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
/** Lay a cutout flat on the table at map pixels (x, y), turned by deg. */
function layFlat(o: THREE.Object3D, x: number, y: number, deg: number, lift = 0.02): void {
  o.rotation.set(-Math.PI / 2, 0, -deg * Math.PI / 180);
  o.position.set(wx(x), lift, wz(y));
}

const angleOf = (el: HTMLElement): number => {
  const s = el.style.rotate || el.style.transform || '';
  const m = /(-?[\d.]+)deg/.exec(s);
  return m ? Number(m[1]) : 0;
};
const font = (px: number, fam: string): string => `${px}px ${fam}, 'Courier New', monospace`;

interface Hit { el: HTMLElement; obj: THREE.Object3D; w: number; h: number; box: HTMLDivElement; up: number }

export function installRoom(stage: HTMLElement): void {
  if (!ON) return;
  document.documentElement.classList.add('room-on');

  const W = 1280, H = 720;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));   // speed: 1.5 is plenty for paper cutouts
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;   // speed: shadows are redrawn only when something on the table moves
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  const canvas = renderer.domElement;
  canvas.id = 'room';
  stage.insertBefore(canvas, stage.firstChild!.nextSibling);
  const hitLayer = document.createElement('div');
  hitLayer.id = 'room-hits';
  stage.insertBefore(hitLayer, canvas.nextSibling);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030303);
  scene.fog = new THREE.Fog(0x030303, 11, 20);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 60);
  if (import.meta.env.DEV) (window as unknown as { __roomCam: THREE.Camera }).__roomCam = camera;   // for the test scripts
  const look = new THREE.Vector3(0.2, 0, 0.5);

  // ---- the table: dark planks, a front edge you can see, the room falling off into black
  const table = new THREE.Mesh(new THREE.PlaneGeometry(17, 11), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [1.4, 8]), color: 0x8a7a6a, roughness: 0.95 }));
  table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(17, 0.35, 0.3), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [2, 0.4]), color: 0x5a4c40, roughness: 0.9 }));
  edge.position.set(0, -0.17, 5.5); edge.receiveShadow = true; scene.add(edge);

  // ---- the board the map is drawn on, with a pale paper rim
  const rim = new THREE.Mesh(new THREE.PlaneGeometry(BOARD + 0.3, BOARD + 0.3), new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.95 }));
  rim.rotation.x = -Math.PI / 2; rim.position.set(BX, 0.006, 0); rim.receiveShadow = true; rim.castShadow = true; scene.add(rim);
  const under = document.createElement('canvas'); under.width = 1400; under.height = 1400;
  const underTex = canvasTex(under);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD, BOARD), new THREE.MeshStandardMaterial({ map: underTex, roughness: 0.96 }));
  board.rotation.x = -Math.PI / 2; board.position.set(BX, 0.012, 0); board.receiveShadow = true; scene.add(board);

  // ---- the lamp on the right: the safelight hung on a stand, a warm bulb and a red one
  const lamp = new THREE.Group();
  lamp.position.set(5.6, 2.3, 1.2); scene.add(lamp);
  const lampCut = cutout(tex('game/kit/safelight.webp'), 1.25, 0.78, { emissive: 0xff2a1a });
  lampCut.castShadow = false; lamp.add(lampCut);
  // it hangs on a black cord from the dark above
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0x080808 }));
  cord.position.set(5.6, 2.3 + 0.35 + 3, 1.2); scene.add(cord);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(radial()), color: 0xff3020, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(4, 4, 1); lamp.add(glow);
  const target = new THREE.Object3D(); target.position.set(-0.6, 0, 0.4); scene.add(target);
  const warm = new THREE.SpotLight(0xf3e2b6, 110, 0, 0.78, 0.85, 1.6);
  warm.position.copy(lamp.position); warm.target = target; warm.castShadow = true;
  warm.shadow.mapSize.set(1024, 1024); warm.shadow.bias = -0.0008; warm.shadow.camera.near = 1; warm.shadow.camera.far = 16;
  scene.add(warm);
  const red = new THREE.SpotLight(0xff2a18, 0, 0, 0.7, 0.6, 1.6);
  red.position.copy(lamp.position); red.target = target; red.castShadow = true;
  red.shadow.mapSize.set(512, 512); red.shadow.bias = -0.0008; red.shadow.camera.near = 1; red.shadow.camera.far = 16;
  scene.add(red);
  // bone-yellow room light: the whole table faintly lit, warm like old paper
  scene.add(new THREE.HemisphereLight(0xe9dcb8, 0x1a140c, 0.55));
  // the cone of light in the air, faint
  const coneLen = lamp.position.distanceTo(target.position);
  const coneGeo = new THREE.ConeGeometry(Math.tan(0.74) * coneLen, coneLen, 48, 1, true);
  coneGeo.translate(0, -coneLen / 2, 0);
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: 0.03, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.position.copy(lamp.position);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), target.position.clone().sub(lamp.position).normalize());
  scene.add(cone);

  // ---- what lies on the map: rebuilt from the HTML whenever night.ts redraws it
  const pinsGroup = new THREE.Group(); scene.add(pinsGroup);
  const hatTex = tex('game/map/hat.webp');
  let hits: Hit[] = [];
  let hatLink: { el: HTMLElement; mesh: THREE.Object3D; x: number; z: number } | null = null;
  const pinTex = new Map<string, Promise<THREE.Texture>>();
  let building = 0;

  async function rebuild(): Promise<void> {
    const ticket = ++building;
    const map = stage.querySelector<HTMLElement>('.night .n-map');
    if (!map) { pinsGroup.clear(); setHits([]); return; }
    await drawUnder(map);
    if (ticket !== building) return;
    const next: THREE.Object3D[] = [], nextHits: { el: HTMLElement; obj: THREE.Object3D; w: number; h: number; up: number }[] = [];
    for (const el of map.querySelectorAll<HTMLElement>('.n-pin')) {
      const t = await pinTexture(el);
      if (ticket !== building) return;
      const x = el.offsetLeft + 52, y = el.offsetTop + 38, deg = angleOf(el);
      const card = cutout(t, 1.04, 0.99);
      const mat = card.material as THREE.MeshStandardMaterial;
      if (el.classList.contains('past')) mat.color.setScalar(0.5);
      else if (el.classList.contains('far')) mat.color.setScalar(0.8);
      const g = new THREE.Group();
      g.add(card);
      if (el.classList.contains('next')) {
        // stands up off the board, leaning back on its pin
        card.position.set(0, 0.495, 0);
        g.position.set(wx(x), 0.02, wz(y + 49));
        g.rotation.set(-Math.PI / 2 + 0.85, -deg * Math.PI / 180, 0, 'YXZ');
        nextHits.push({ el, obj: g, w: 1.04, h: 0.99, up: 0 });
      } else {
        layFlat(g, x, y + 11, deg, 0.03);
        nextHits.push({ el, obj: g, w: 1.04, h: 0.99, up: -1 });
      }
      next.push(g);
    }
    let nextHat: typeof hatLink = null;
    for (const el of map.querySelectorAll<HTMLImageElement>('img.n-hat')) {
      const hat = cutout(hatTex, 0.82, 0.6);
      layFlat(hat, el.offsetLeft - 138, el.offsetTop + 70, -14, 0.16);   // a little left and down, clear of the minutes tags
      next.push(hat);
      nextHat = { el, mesh: hat, x: hat.position.x, z: hat.position.z };
    }
    for (const el of map.querySelectorAll<HTMLElement>('.n-cab, .n-min[title]')) nextHits.push({ el, obj: flatAnchor(el), w: el.offsetWidth / PX, h: el.offsetHeight / PX, up: -1 });
    const scr = map.closest<HTMLElement>('.night');
    if (scr) await props(scr, next, nextHits);
    if (ticket !== building) return;
    pinsGroup.clear(); dirty = true;
    for (const o of next) pinsGroup.add(o);
    hatLink = nextHat;
    setHits(nextHits);
  }

  function flatAnchor(el: HTMLElement): THREE.Object3D {
    const o = new THREE.Object3D();
    layFlat(o, el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2, 0, 0.02);
    o.updateMatrixWorld();
    return o;
  }

  function setHits(list: { el: HTMLElement; obj: THREE.Object3D; w: number; h: number; up: number }[]): void {
    hitLayer.textContent = '';
    hits = list.map((h) => {
      const box = document.createElement('div');
      box.className = 'room-hit' + (h.up >= 0 || h.el.tagName === 'BUTTON' ? ' go' : '');
      const tip = h.el.dataset.tip ?? h.el.getAttribute('title') ?? '';
      if (tip) box.title = tip;
      if (h.el.tagName === 'BUTTON') box.addEventListener('click', () => { if (h.up >= 0 && !h.el.classList.contains('off')) startDive(h.obj); h.el.click(); });
      box.addEventListener('mouseenter', () => { hovered = h.obj; });
      box.addEventListener('mouseleave', () => { if (hovered === h.obj) hovered = null; });
      hitLayer.appendChild(box);
      return { ...h, box };
    });
  }

  async function pinTexture(el: HTMLElement): Promise<THREE.Texture> {
    const src = el.querySelector('img')?.getAttribute('src') ?? '';
    const down = el.classList.contains('down'), label = el.querySelector('em')?.textContent ?? '', name = el.querySelector('.nm')?.textContent ?? '';
    const key = `${src}|${down}|${label}|${name}`;
    let p = pinTex.get(key);
    if (!p) {
      p = (async () => {
        const S = 4, c = document.createElement('canvas'); c.width = 104 * S; c.height = 99 * S;
        const g = c.getContext('2d')!; g.scale(S, S);
        const im = await image(src);
        g.drawImage(im, 0, 0, 104, 77);
        if (down) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, 104, 77); g.fillStyle = '#c9c9c9'; g.font = font(44, "'Top Secret'"); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 52, 40); }
        if (name) { g.fillStyle = '#1b1b1b'; g.font = font(14, "'28 Days Later'"); g.textAlign = 'center'; g.textBaseline = 'middle'; wrap(g, name, 52, 38, 92, 15); }
        // the pin head
        const r = g.createRadialGradient(50, 3, 0.5, 52, 5, 5); r.addColorStop(0, '#9a9a9a'); r.addColorStop(1, '#222'); g.fillStyle = r; g.beginPath(); g.arc(52, 5, 4.5, 0, Math.PI * 2); g.fill();
        // the label strip under the print
        g.font = font(11, "'Boston Traffic'");
        const tw = Math.min(100, g.measureText(label).width + 12);
        g.fillStyle = '#d8d2c4'; g.fillRect(52 - tw / 2, 73, tw, 17);
        g.fillStyle = '#141414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 52, 82, 96);
        return canvasTex(c);
      })();
      pinTex.set(key, p);
    }
    return p;
  }


  // ---- your things on the table, in place of the old paper strips (phase 2). Each is a flat cutout;
  // each one that did something still does it (its hit box clicks the old button).
  const img = (src: string): THREE.Texture => { let t = kit.get(src); if (!t) { t = tex(src); kit.set(src, t); } return t; };
  const kit = new Map<string, THREE.Texture>();
  const paperCache = new Map<string, THREE.Texture>();
  /** A torn paper slip with typed lines on it, as a texture; w and h in table units. */
  function paper(lines: string[], w: number, h: number, o: { size?: number; fam?: string; bg?: string; ink?: string; align?: CanvasTextAlign } = {}): THREE.Texture {
    const key = JSON.stringify([lines, w, h, o]);
    let t = paperCache.get(key);
    if (t) return t;
    const S = 160, c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S);
    const g = c.getContext('2d')!;
    g.fillStyle = o.bg ?? '#d9d2c1';
    g.beginPath();
    // a torn edge: a few wobbles along each side
    const jag = (n: number, a: number): number => (Math.sin(n * 12.9898 + a * 78.233) * 43758.5453 % 1 + 1) % 1;
    const cw = c.width, ch = c.height, e = 6;
    g.moveTo(jag(1, 1) * e, jag(2, 1) * e);
    for (let i = 1; i <= 12; i++) g.lineTo(cw * i / 12, jag(i, 2) * e);
    for (let i = 1; i <= 6; i++) g.lineTo(cw - jag(i, 3) * e, ch * i / 6);
    for (let i = 11; i >= 0; i--) g.lineTo(cw * i / 12, ch - jag(i, 4) * e);
    for (let i = 5; i >= 1; i--) g.lineTo(jag(i, 5) * e, ch * i / 6);
    g.closePath(); g.fill();
    const size = (o.size ?? 0.2) * S;
    g.fillStyle = o.ink ?? '#141414'; g.font = font(size, o.fam ?? "'Boston Traffic'"); g.textBaseline = 'middle'; g.textAlign = o.align ?? 'center';
    const x = (o.align ?? 'center') === 'center' ? cw / 2 : size * 0.6;
    lines.forEach((l, i) => g.fillText(l, x, ch / 2 + (i - (lines.length - 1) / 2) * size * 1.25, cw - size));
    t = canvasTex(c); paperCache.set(key, t);
    return t;
  }
  /** Lay something flat at table point (x, z), turned by deg; returns the mesh. */
  function lay(t: THREE.Texture, w: number, h: number, x: number, z: number, deg: number, lift = 0.02): THREE.Mesh {
    const m = cutout(t, w, h);
    m.rotation.set(-Math.PI / 2, 0, -deg * Math.PI / 180); m.position.set(x, lift, z);
    return m;
  }
  const strip = (el: Element | null): string => (el?.textContent ?? '').replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();

  async function props(scr: HTMLElement, out: THREE.Object3D[], hit: { el: HTMLElement; obj: THREE.Object3D; w: number; h: number; up: number }[]): Promise<void> {
    const side = scr.querySelector<HTMLElement>('.n-side');
    if (!side) return;
    const notes = [...side.querySelectorAll<HTMLElement>(':scope > .sc')].map((e) => ({ e, t: strip(e) }));
    const find = (word: string): { e: HTMLElement; t: string } | undefined => notes.find((n) => n.t.startsWith(word));
    const L = -5.0;   // the left of the table

    // the clock, standing on its back leg, with its hands at the right time and the time typed under it
    const clockEl = side.querySelector<HTMLElement>('.n-clock');
    if (clockEl) {
      const time = strip(clockEl.querySelector('b'));
      const g = new THREE.Group();
      const face = cutout(img('game/kit/clock-face.webp'), 1.5, 1.5); face.position.set(0, 0.75, 0); g.add(face);
      const m = /(\d+):(\d+)\s*(AM|PM)?/i.exec(time);
      if (m) {
        const hr = Number(m[1]) % 12, mn = Number(m[2]);
        const hand = (src: string, len: number, turn: number, z: number): void => {
          const h = cutout(img(src), len * 0.19, len); h.geometry.translate(0, len * 0.36, 0);
          h.position.set(0, 0.75, z); h.rotation.z = -turn; g.add(h);
        };
        hand('game/kit/clock-hour.png', 0.42, (hr + mn / 60) / 12 * Math.PI * 2, 0.01);
        hand('game/kit/clock-minute.png', 0.6, mn / 60 * Math.PI * 2, 0.02);
      }
      g.position.set(L - 0.3, 0.02, -2.9); g.rotation.set(-0.55, 0.25, 0, 'YXZ');
      out.push(g);
      hit.push({ el: clockEl, obj: g, w: 1.5, h: 1.5, up: -2 });
      const tag = lay(paper([time], 1.3, 0.38, { size: 0.24, fam: "'Top Secret'" }), 1.3, 0.38, L - 0.3, -1.9, -2);
      out.push(tag);
    }
    // the 3:15 and 6:00 countdowns, typed on slips beside the clock
    const crane = find('3:15'), dawn = find('6:00');
    if (crane) { const m = lay(paper([crane.t], 1.7, 0.36, { size: 0.19, bg: crane.e.classList.contains('lie') ? '#8c2a26' : undefined, ink: crane.e.classList.contains('lie') ? '#e8e2d6' : undefined }), 1.7, 0.36, L + 1.45, -3.0, 3); out.push(m); hit.push({ el: crane.e, obj: m, w: 1.7, h: 0.36, up: -1 }); }
    if (dawn) { const m = lay(paper([dawn.t], 1.7, 0.36, { size: 0.19 }), 1.7, 0.36, L + 1.4, -2.5, -2); out.push(m); hit.push({ el: dawn.e, obj: m, w: 1.7, h: 0.36, up: -1 }); }

    // the Heat notice, as it is now: the torn wanted-notice with the number
    const notice = side.querySelector<HTMLElement>('.n-notice');
    if (notice) {
      const hot = notice.classList.contains('hot');
      const key = `notice|${strip(notice.querySelector('b'))}|${strip(notice.querySelector('i'))}|${hot}`;
      let t = paperCache.get(key);
      if (!t) {
        const c = document.createElement('canvas'); c.width = 840; c.height = 384; const g = c.getContext('2d')!;
        g.fillStyle = '#d9d2c1'; g.fillRect(0, 0, 840, 384); g.globalAlpha = 0.45; g.drawImage(await image('game/map/notice.webp'), 0, 0, 840, 384); g.globalAlpha = 1;
        g.fillStyle = '#161616'; g.font = font(54, "'Boston Traffic'"); g.textBaseline = 'top'; g.fillText('HEAT', 34, 26);
        g.fillStyle = hot ? '#8c2a26' : '#161616'; g.font = font(130, "'Top Secret'"); g.textAlign = 'right'; g.fillText(strip(notice.querySelector('b')), 800, 10);
        g.textAlign = 'left'; g.font = font(52, "'28 Days Later'"); g.textBaseline = 'bottom'; g.fillText(strip(notice.querySelector('i')), 34, 356, 780);
        t = canvasTex(c); paperCache.set(key, t);
      }
      const m = lay(t, 2.3, 1.05, L + 0.1, -0.85, -2); out.push(m); hit.push({ el: notice, obj: m, w: 2.3, h: 1.05, up: -1 });
    }

    // the notebook: loop and row written in it; clicking it opens the night's notebook
    const loop = find('LOOP'), row = find('ROW');
    const nbBtn = side.querySelector<HTMLElement>('[data-what="n-log"]');
    {
      const key = `nb|${loop?.t}|${row?.t}`;
      let t = paperCache.get(key);
      if (!t) {
        const c = document.createElement('canvas'); c.width = 720; c.height = 551; const g = c.getContext('2d')!;
        g.drawImage(await image('game/kit/notebook.webp'), 0, 0);
        g.fillStyle = '#1b1b1b'; g.font = font(64, "'Reenie Beanie'"); g.textBaseline = 'middle';
        g.fillText(`Loop ${(loop?.t ?? '').replace('LOOP ', '')}`, 110, 250); g.fillText(`Row ${(row?.t ?? '').replace('ROW ', '')}`, 110, 340);
        t = canvasTex(c); paperCache.set(key, t);
      }
      const m = lay(t, 2.0, 1.53, L - 0.1, 0.85, 3); out.push(m);
      if (nbBtn) hit.push({ el: nbBtn, obj: m, w: 2.0, h: 1.53, up: -1 });
    }

    // cash: the bills, with the amount on the paper band round them
    const cash = find('CASH');
    if (cash) {
      const bills = lay(img('game/map/bills.webp'), 1.5, 0.9, L - 0.35, 2.6, -6, 0.03); out.push(bills);
      const band = lay(paper([cash.t.replace('CASH ', '')], 0.62, 0.36, { size: 0.24, fam: "'Top Secret'" }), 0.62, 0.36, L - 0.35, 2.6, -6, 0.05); out.push(band);
      hit.push({ el: side.querySelector<HTMLElement>('.n-cash') ?? cash.e, obj: bills, w: 1.5, h: 0.9, up: -1 });
    }
    // nerve: the matchbook, with the count written on it
    const nerve = find('NERVE');
    if (nerve) {
      const mb = lay(img('game/kit/matches.webp'), 0.5, 1.08, L + 1.15, 2.55, 12, 0.03); out.push(mb);
      const tag = lay(paper([nerve.t], 1.1, 0.3, { size: 0.17 }), 1.1, 0.3, L + 1.25, 3.3, -3); out.push(tag);
      hit.push({ el: nerve.e, obj: mb, w: 0.5, h: 1.08, up: -1 });
    }
    // wounds and coffee, when there are any: slips under the notebook
    let z = 1.9;
    for (const word of ['WOUNDS', 'COFFEE']) {
      const n = find(word); if (!n) continue;
      const lie = n.e.classList.contains('lie');
      const m = lay(paper([n.t], 1.25, 0.32, { size: 0.17, bg: lie ? '#8c2a26' : undefined, ink: lie ? '#e8e2d6' : undefined }), 1.25, 0.32, L + 1.25, z, 2); out.push(m);
      hit.push({ el: n.e, obj: m, w: 1.25, h: 0.32, up: -1 }); z += 0.38;
    }

    // keepsakes: the real thing where we have it (the lighter), a labelled tag otherwise
    const right = 5.1;
    const keeps = [...side.querySelectorAll<HTMLElement>('.n-keep')];
    keeps.forEach((k, i) => {
      const name = strip(k);
      const x = right + (i % 2) * 0.9, zz = 2.2 + Math.floor(i / 2) * 1.0;
      const m = /LIGHTER/.test(name) ? lay(img('game/kit/lighter.webp'), 0.45, 0.8, x, zz, 18, 0.03)
        : lay(paper([name], 1.2, 0.3, { size: 0.15 }), 1.2, 0.3, x, zz, i % 2 ? 4 : -4);
      out.push(m); hit.push({ el: k, obj: m, w: /LIGHTER/.test(name) ? 0.45 : 1.2, h: /LIGHTER/.test(name) ? 0.8 : 0.3, up: -1 });
    });
    // pockets: what you carry, as tags you click to use
    [...side.querySelectorAll<HTMLElement>('[data-act="n-item"]')].forEach((b, i) => {
      const m = lay(paper([strip(b)], 1.25, 0.32, { size: 0.16, bg: b.classList.contains('off') ? '#8f8a80' : undefined }), 1.25, 0.32, right + 0.3, -3.6 + i * 0.42, i % 2 ? 2 : -2);
      out.push(m); hit.push({ el: b, obj: m, w: 1.25, h: 0.32, up: -1 });
    });
    // the deck: the envelope; the rest of the tools as tags along the table's front edge
    const deck = side.querySelector<HTMLElement>('[data-what="n-deck"]');
    if (deck) { const m = lay(img('game/kit/envelope.webp'), 0.95, 1.34, right + 0.55, -1.3, 8, 0.03); out.push(m); hit.push({ el: deck, obj: m, w: 0.95, h: 1.34, up: -1 });
      out.push(lay(paper(['DECK'], 0.7, 0.26, { size: 0.15 }), 0.7, 0.26, right + 0.55, -0.4, -3, 0.05)); }
    const tools: [string, string][] = [['[data-what="case"]', 'CASE BOARD'], ['[data-what="pause"]', 'PAUSE'], ['[data-what="help"]', 'HELP'], ['[data-act="title"]', 'QUIT']];
    tools.forEach(([sel, name], i) => {
      const b = side.querySelector<HTMLElement>(sel); if (!b) return;
      const w = 0.4 + name.length * 0.14;
      const m = lay(paper([name], w, 0.42, { size: 0.23, bg: name === 'QUIT' ? '#8f8a80' : undefined }), w, 0.42, right + 0.2 + (i % 2) * 1.5, 0.2 + Math.floor(i / 2) * 0.6, i % 2 ? 3 : -2);
      out.push(m); hit.push({ el: b, obj: m, w, h: 0.42, up: -1 });
    });
    // the line about tonight's job, on a slip
    const hint = scr.querySelector<HTMLElement>('.n-hint');
    if (hint) {
      const words = strip(hint).split(' '), lines: string[] = []; let line = '';
      for (const w of words) { if ((line + ' ' + w).length > 24 && line) { lines.push(line); line = w; } else line = line ? `${line} ${w}` : w; }
      if (line) lines.push(line);
      const h = 0.28 + lines.length * 0.25;
      out.push(lay(paper(lines, 2.5, h, { size: 0.17, fam: "'Courier Prime'", align: 'left' }), 2.5, h, L + 2.3, -4.6, -1.5));
    }
  }

  // the board itself: felt, the street-map strips, rows, threads and the paper tags, painted once per redraw
  const feltP = image('game/map/board.webp'), streetP = image('game/map/street-map.webp');
  async function drawUnder(map: HTMLElement): Promise<void> {
    const [felt, street] = await Promise.all([feltP, streetP]);
    const g = under.getContext('2d')!, S = under.width / 700;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(felt, 0, 0, 1280, 720, 0, 0, under.width, under.height);
    g.setTransform(S, 0, 0, S, -300 * S, 10 * S);   // map pixel space
    for (const el of map.querySelectorAll<HTMLElement>('.n-lane')) {
      const [bx, by] = (el.style.backgroundPosition || '0px 0px').split(' ').map((v) => -parseFloat(v));
      g.globalAlpha = 0.55; g.drawImage(street, bx!, by!, 140, 97, el.offsetLeft, el.offsetTop, 140, 97); g.globalAlpha = 1;
    }
    for (const el of map.querySelectorAll<HTMLElement>('.n-rowno')) {
      g.fillStyle = '#a49e90'; g.font = font(13, "'Top Secret'"); g.textBaseline = 'top'; g.textAlign = 'left';
      g.fillText(el.firstChild?.textContent ?? '', el.offsetLeft + 36, el.offsetTop);
      const kind = el.querySelector('i')?.textContent; if (kind) { g.font = font(9, "'Boston Traffic'"); g.fillText(kind, el.offsetLeft + 36, el.offsetTop + 15); }
    }
    for (const el of map.querySelectorAll<HTMLElement>('.n-thread')) {
      const a = angleOf(el) * Math.PI / 180, x0 = el.offsetLeft, y0 = el.offsetTop, len = el.offsetWidth;
      g.strokeStyle = el.classList.contains('red') ? '#9c2b24' : 'rgba(225,220,210,.75)'; g.lineWidth = el.classList.contains('red') ? 3.5 : 2.4;
      g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 3; g.shadowOffsetY = 2;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * len, y0 + Math.sin(a) * len); g.stroke();
      g.shadowColor = 'transparent';
    }
    for (const el of map.querySelectorAll<HTMLElement>(':scope > .sc')) {
      const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      if (!text) continue;
      g.save(); g.translate(el.offsetLeft, el.offsetTop); g.rotate(angleOf(el) * Math.PI / 180);
      g.font = font(17, "'Boston Traffic'");
      const w = g.measureText(text).width + 18;
      g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 4; g.shadowOffsetY = 3;
      g.fillStyle = el.classList.contains('lie') ? '#8c2a26' : '#d8d2c4'; g.fillRect(0, 0, w, 28);
      g.shadowColor = 'transparent';
      g.fillStyle = el.classList.contains('lie') ? '#e0dcd4' : '#141414'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, 9, 15);
      g.restore();
    }
    for (const el of map.querySelectorAll<HTMLElement>('.n-cab img')) { const im = await image(el.getAttribute('src')!); const b = el.parentElement!; g.drawImage(im, b.offsetLeft, b.offsetTop, 54, 30); }
    underTex.needsUpdate = true; dirty = true;
  }

  // ---- the room around the table (phase 3): the wall with the case board behind it, the sink on the left, the door on the right.
  // You turn to them: the case board takes you to the wall, the deck to the sink, the notebook (pause) to the door.
  const FLOOR = -3.2;
  const wallMat = (rx: number, ry: number): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ map: tex('game/back/studio-wall.webp', [rx, ry]), color: 0x6a6258, roughness: 0.97 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [2, 10]), color: 0x2a241e, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), wallMat(3, 1.2));
  back.position.set(0, FLOOR + 6, -7.5); back.receiveShadow = true; scene.add(back);
  const leftW = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), wallMat(3, 1.2));
  leftW.rotation.y = Math.PI / 2; leftW.position.set(-12.5, FLOOR + 6, 5.5); scene.add(leftW);
  const rightW = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), wallMat(3, 1.2));
  rightW.rotation.y = -Math.PI / 2; rightW.position.set(12.5, FLOOR + 6, 5.5); scene.add(rightW);

  // the case board: felt in a pale frame, hung on the back wall; the case board screen's photos land on it
  const CB = new THREE.Vector3(0, 3.7, -7.42);
  const cbFrame = new THREE.Mesh(new THREE.BoxGeometry(11.9, 6.8, 0.12), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [3, 0.5]), color: 0x9a8a74, roughness: 0.9 }));
  cbFrame.position.copy(CB); scene.add(cbFrame);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 6.4), new THREE.MeshStandardMaterial({ map: tex('game/map/board.webp'), color: 0xc4bcae, roughness: 0.98 }));
  cb.position.set(CB.x, CB.y, CB.z + 0.07); scene.add(cb);

  // the sink: a long dark counter on the left wall, three trays of chemicals, prints drying on a line above
  const SX = -11.3;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, -FLOOR + 0.1, 9), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [1, 3]), color: 0x3a322a, roughness: 0.9 }));
  counter.position.set(SX, (FLOOR + 0.1) / 2, 0); scene.add(counter);
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x9c968c, roughness: 0.6 });
  const bath = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.12, metalness: 0.1 });
  for (const z of [-2.6, 0, 2.6]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 2.2), trayMat); tray.position.set(SX + 0.2, 0.2, z); scene.add(tray);
    const liquid = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), bath); liquid.rotation.x = -Math.PI / 2; liquid.position.set(SX + 0.2, 0.31, z); scene.add(liquid);
  }
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 10, 6), new THREE.MeshBasicMaterial({ color: 0x0c0c0c }));
  line.rotation.x = Math.PI / 2; line.position.set(-12.2, 3.6, 0); scene.add(line);
  ['pub', 'diner', 'waterfront', 'jazz-club', 'studio', 'chapel', 'hotel-bar'].forEach((name, i) => {
    const z = -3.9 + i * 1.3, sag = Math.sin((i / 6) * Math.PI) * 0.12;
    const print = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.78), new THREE.MeshStandardMaterial({ map: tex(`game/map/print-${name}.webp`), roughness: 0.6, side: THREE.DoubleSide }));
    print.rotation.set(0, Math.PI / 2, (i % 2 ? 1 : -1) * 0.04); print.position.set(-12.15, 3.2 - sag, z); scene.add(print);
    const clip = cutout(tex('game/kit/clip.webp'), 0.22, 0.26); clip.rotation.y = Math.PI / 2; clip.position.set(-12.12, 3.6 - sag, z); scene.add(clip);
  });

  // the door: dark planks in a frame, a sign, your coat and hat on the hook beside it
  const DZ = -1.6;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.6, 2.6), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [0.6, 1]), color: 0x4a3c30, roughness: 0.85 }));
  door.position.set(12.42, FLOOR + 2.8, DZ); scene.add(door);
  const jamb = new THREE.MeshStandardMaterial({ color: 0x1e1812, roughness: 0.9 });
  for (const dz of [-1.42, 1.42]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.8, 0.22), jamb); j.position.set(12.4, FLOOR + 2.9, DZ + dz); scene.add(j); }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 3.06), jamb); lintel.position.set(12.4, FLOOR + 5.8, DZ); scene.add(lintel);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.35, metalness: 0.6 }));
  knob.position.set(12.3, FLOOR + 2.7, DZ + 0.95); scene.add(knob);
  const sign = cutout(paper(['DARKROOM', 'KEEP OUT'], 1.5, 0.7, { size: 0.22 }), 1.5, 0.7);
  sign.rotation.set(0, -Math.PI / 2, 0.03); sign.position.set(12.34, FLOOR + 4.4, DZ); scene.add(sign);
  const coat = cutout(tex('game/kessler/coat.webp'), 1.5, 1.32); coat.rotation.y = -Math.PI / 2; coat.position.set(12.4, FLOOR + 3.6, DZ + 2.15); scene.add(coat);
  const hat = cutout(tex('game/kessler/hat.webp'), 0.8, 0.59); hat.rotation.y = -Math.PI / 2; hat.position.set(12.38, FLOOR + 4.55, DZ + 2.15); scene.add(hat);

  // dim bone-yellow light at each place you can turn to, and the red bulb reaching the walls when it flashes
  for (const [x, y, z] of [[0, 5.5, -3.5], [-8, 5, 0], [9.5, 3.5, 0.5]] as const) { const p = new THREE.PointLight(0xe9dcb8, 26, 0, 1.3); p.position.set(x, y, z); scene.add(p); }
  const redRoom = new THREE.PointLight(0xff2a18, 0, 0, 1.2); redRoom.position.copy(lamp.position); scene.add(redRoom);

  // where the camera goes for each place
  type Spot = 'table' | 'wall' | 'sink' | 'door';
  const SPOTS: Record<Exclude<Spot, 'table'>, { pos: THREE.Vector3; look: THREE.Vector3 }> = {
    wall: { pos: new THREE.Vector3(0, CB.y, 2.6), look: new THREE.Vector3(0, CB.y, CB.z) },
    sink: { pos: new THREE.Vector3(-3.2, 3.6, 0.2), look: new THREE.Vector3(-12, 1.7, 0.2) },
    door: { pos: new THREE.Vector3(6.6, 1.7, 4.2), look: new THREE.Vector3(12.4, 0.8, -6.4) },
  };
  const veil = document.getElementById('veil');
  const spotNow = (): Spot => {
    const s = veil?.querySelector('.scr');
    if (!s) return 'table';
    if (s.classList.contains('scr-case')) return 'wall';
    if (s.classList.contains('scr-deck')) return 'sink';
    if (s.classList.contains('scr-pause')) return 'door';
    return 'table';
  };
  // arrow keys turn you: up to the wall, left to the sink, right to the door; any arrow turns you back to the table
  window.addEventListener('keydown', (ev) => {
    if (!document.documentElement.classList.contains('room-live') || !ev.key.startsWith('Arrow')) return;
    if (spotNow() !== 'table') { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); ev.preventDefault(); return; }
    if (veil?.querySelector('.scr, .pop')) return;
    const sel = ev.key === 'ArrowUp' ? '[data-what="case"]' : ev.key === 'ArrowLeft' ? '[data-what="n-deck"]' : ev.key === 'ArrowRight' ? '[data-what="pause"]' : '';
    const b = sel ? stage.querySelector<HTMLElement>(`.night ${sel}`) : null;
    if (b) { b.click(); ev.preventDefault(); }
  });

  // ---- redraw when the night screen changes
  let queued = false;
  const queue = (): void => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; void rebuild(); }); };
  // watch only the HUD (where night.ts writes the map), never our own hit boxes
  new MutationObserver(queue).observe(stage.querySelector('#hud') ?? stage, { childList: true, subtree: true });
  void document.fonts?.ready.then(queue);

  // ---- the lamp's red flashes: none at zero Guilt; more often, longer and brighter as it grows
  let flashUntil = 0, flashPeak = 0, nextFlash = performance.now() + 2000;
  const guilt = (): number => Math.max(0, Math.min(1, parseFloat(document.documentElement.style.getPropertyValue('--guilt')) || 0));   // the inline value app.ts sets: no style recalculation
  const lessMotion = (): boolean => stage.classList.contains('less-motion');
  function redNow(now: number): number {
    const g = guilt();
    if (g <= 0) return 0;
    if (now > nextFlash && now > flashUntil) {
      const len = 140 + g * 700 + Math.random() * 260 * g;
      flashUntil = now + len; flashPeak = 0.35 + g * 0.65;
      const gap = (9000 - g * 7600) * (0.5 + Math.random());   // about 9 s apart at the faintest, under 1.5 s at the worst
      nextFlash = flashUntil + gap;
    }
    if (now > flashUntil) return 0;
    // a bulb catching: a few quick stutters, then on
    const left = flashUntil - now, stutter = lessMotion() ? 1 : (Math.sin(now / 23) > -0.3 || left < 90 ? 1 : 0.25);
    return flashPeak * stutter;
  }

  // ---- the camera: seated, looking down, leaning a little with the mouse
  let mx = 0, my = 0, hovered: THREE.Object3D | null = null;
  stage.addEventListener('mousemove', (ev) => {
    const r = stage.getBoundingClientRect();
    mx = ((ev.clientX - r.left) / r.width) * 2 - 1; my = ((ev.clientY - r.top) / r.height) * 2 - 1;
  });

  const v = new THREE.Vector3();
  function placeHits(): void {
    for (const h of hits) {
      h.obj.updateMatrixWorld();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      const corners = h.up >= 0 || h.up === -2 ? [[-h.w / 2, 0], [h.w / 2, 0], [-h.w / 2, h.h], [h.w / 2, h.h]] : [[-h.w / 2, -h.h / 2], [h.w / 2, -h.h / 2], [-h.w / 2, h.h / 2], [h.w / 2, h.h / 2]];
      for (const [cx, cy] of corners) {
        v.set(cx!, cy!, 0);
        if (h.up >= 0 || h.up === -2) v.applyMatrix4(h.obj.matrixWorld); else { v.set(cx!, -cy!, 0).applyMatrix4(h.obj.matrixWorld); }
        v.project(camera);
        const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      const s = h.box.style; s.left = `${x0}px`; s.top = `${y0}px`; s.width = `${x1 - x0}px`; s.height = `${y1 - y0}px`;
    }
  }

  // ---- phase 4: diving into a stop. The camera drops into the print you picked and the room goes black; the stop's
  // own scene opens. Coming back, you rise out of the same print to your seat.
  const fade = document.createElement('div');
  fade.id = 'room-fade';
  stage.appendChild(fade);
  let dive: { from: THREE.Vector3; fromLook: THREE.Vector3; to: THREE.Vector3; toLook: THREE.Vector3; t0: number; dur: number; up?: boolean } | null = null;
  let rise: { pos: THREE.Vector3; look: THREE.Vector3 } | null = null;
  const fadeTo = (o: number, ms: number): void => { fade.style.transition = ms ? `opacity ${ms}ms ease-out` : 'none'; fade.style.opacity = String(o); };
  function startDive(obj: THREE.Object3D): void {
    if (lessMotion()) return;
    const p = new THREE.Vector3(); obj.updateMatrixWorld(); obj.getWorldPosition(p);
    const look2 = p.clone().add(new THREE.Vector3(0, 0.45, 0));
    const to = look2.clone().add(camPos.clone().sub(look2).normalize().multiplyScalar(0.55));
    dive = { from: camPos.clone(), fromLook: camLook.clone(), to, toLook: look2, t0: performance.now(), dur: 640 };
  }
  // ---- phase 5: interrogations at the same table. You sit at its near edge and look across; the suspect (the game's
  // own paper puppet) stands on the far side, and the place's photo hangs behind him as a big print on the wall.
  const placeMat = new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.95 });
  const placeWall = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 6.3), placeMat);
  placeWall.position.set(0, 2.2, -7.3); placeWall.visible = false; scene.add(placeWall);
  let placeSrc = '';
  const ACROSS = { pos: new THREE.Vector3(0.2, 1.75, 8.6), look: new THREE.Vector3(0, 1.35, -6) };
  const fpBack = (): HTMLImageElement | null => stage.classList.contains('fp') ? stage.querySelector<HTMLImageElement>('#set img.bd-strip') : null;

  type Mode = 'map' | 'fp' | null;
  let mode: Mode = null, last = performance.now(), started = false, lastRed = -1;
  const lastLook = new THREE.Vector3();
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
  function frame(now: number): void {
    requestAnimationFrame(frame);
    const back = fpBack();
    const m: Mode = stage.querySelector('.night .n-map') ? 'map' : back ? 'fp' : null;
    if (m !== mode) {
      const was = mode; mode = m; dirty = true;
      document.documentElement.classList.toggle('room-live', m === 'map');
      document.documentElement.classList.toggle('room-fp', m === 'fp');
      board.visible = rim.visible = pinsGroup.visible = m !== 'fp';
      placeWall.visible = m === 'fp';
      if (was === 'map' && dive) { rise = { pos: dive.to.clone(), look: dive.toLook.clone() }; dive = null; fadeTo(1, 0); requestAnimationFrame(() => fadeTo(0, 380)); }
      if (m === 'map' && rise) { dive = { from: rise.pos, fromLook: rise.look, to: new THREE.Vector3(0.15, 8.6, 6.9), toLook: look.clone(), t0: now, dur: 900, up: true }; rise = null; fadeTo(1, 0); requestAnimationFrame(() => fadeTo(0, 500)); }
      if (m === 'fp') { camPos.copy(ACROSS.pos); camLook.copy(ACROSS.look); }
    }
    if (!mode) return;
    if (mode === 'fp' && back && back.src !== placeSrc) {
      placeSrc = back.src;
      const t = tex(placeSrc); placeMat.map = t; placeMat.needsUpdate = true;
    }
    const spot = mode === 'fp' ? 'table' : spotNow();
    const k = lessMotion() || spot !== 'table' ? 0 : 1;
    if (mode === 'fp') { wantPos.set(ACROSS.pos.x + mx * 0.25 * k, ACROSS.pos.y - my * 0.12 * k, ACROSS.pos.z); wantLook.set(ACROSS.look.x + mx * 0.4 * k, ACROSS.look.y, ACROSS.look.z); }
    else if (spot === 'table') { wantPos.set(0.15 + mx * 0.35 * k, 8.6 - my * 0.25 * k, 6.9 + my * 0.25 * k); wantLook.set(look.x + mx * 0.15 * k, look.y, look.z); }
    else { wantPos.copy(SPOTS[spot].pos); wantLook.copy(SPOTS[spot].look); }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const a = lessMotion() || !started ? 1 : 1 - Math.exp(-dt / 0.16);
    started = true;
    if (dive) {
      const t = Math.min(1, (now - dive.t0) / dive.dur), e = t * t * (3 - 2 * t);
      camPos.lerpVectors(dive.from, dive.to, e); camLook.lerpVectors(dive.fromLook, dive.toLook, e);
      if (dive.up) { if (t >= 1) dive = null; }
      else {
        fadeTo(Math.max(0, (t - 0.72) / 0.28), 0);
        if (t >= 1 && now - dive.t0 > dive.dur + 120) { dive = null; fadeTo(0, 250); }
      }   // the stop opened on the table itself (a sheet), or nothing happened: come back up
    } else { camPos.lerp(wantPos, a); camLook.lerp(wantLook, a); }
    // the hat walks with its HTML twin
    let moved = false;
    if (hatLink && hatLink.el.getAnimations().length) {
      moved = true;
      const m = /(-?[\d.]+)px\s+(-?[\d.]+)px/.exec(getComputedStyle(hatLink.el).translate || '');
      hatLink.mesh.position.x = hatLink.x + (m ? +m[1]! / PX : 0); hatLink.mesh.position.z = hatLink.z + (m ? +m[2]! / PX : 0);
    }
    if (camPos.distanceToSquared(camera.position) > 1e-7 || camLook.distanceToSquared(lastLook) > 1e-7) moved = true;
    camera.position.copy(camPos); camera.lookAt(camLook); lastLook.copy(camLook);
    const vis = spot === 'table' ? '' : 'hidden';
    if (hitLayer.style.visibility !== vis) hitLayer.style.visibility = vis;
    // hovered stops lift toward you
    for (const h of hits) {
      if (h.up < 0 && h.up > -1.5) continue;
      if (h.up === -2) continue;
      const want = h.obj === hovered ? 1 : 0;
      if (Math.abs(want - h.up) < 0.002) continue;
      h.up += (want - h.up) * 0.2; moved = true;
      h.obj.position.y = 0.02 + h.up * 0.35;
      h.obj.scale.setScalar(1 + h.up * 0.12);
    }
    const r = redNow(now);
    // speed: draw only when something changed (camera, a lifted stop, the walking hat, a flash, a new texture)
    if (!moved && !dirty && r === lastRed && !dive) return;
    if (moved || dirty) renderer.shadowMap.needsUpdate = true;
    dirty = false; lastRed = r;
    red.intensity = r * 260;
    redRoom.intensity = r * 60;
    warm.intensity = 110 * (1 - r * 0.45);
    glow.material.opacity = r * 0.9;
    const lm = lampCut.material as THREE.MeshStandardMaterial; lm.emissiveIntensity = 1; lm.emissive.setRGB(0.06 + r * 0.55, 0.05 - r * 0.04, 0.05 - r * 0.04);
    coneMat.color.setRGB(1, 0.85 - r * 0.7, 0.63 - r * 0.55);
    coneMat.opacity = 0.03 + r * 0.05;
    lamp.lookAt(camera.position);
    placeHits();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}

function radial(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return c;
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number): void {
  const words = text.split(' '), lines: string[] = [];
  let line = '';
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
}
