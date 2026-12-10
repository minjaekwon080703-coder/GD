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

const ON = /[?&]room\b/.test(window.location.search);
export const roomOn = (): boolean => ON;

// map pixels to table units: 100 px of the old flat map = 1 unit; the board covers x 300..1000, y -10..690
const PX = 100, CX = 650, CY = 340, BOARD = 7;
const wx = (px: number): number => (px - CX) / PX;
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
function tex(src: string, repeat?: [number, number]): THREE.Texture {
  const t = loader.load(src);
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
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  canvas.id = 'room';
  stage.insertBefore(canvas, stage.firstChild!.nextSibling);
  const hitLayer = document.createElement('div');
  hitLayer.id = 'room-hits';
  stage.insertBefore(hitLayer, canvas.nextSibling);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030303);
  scene.fog = new THREE.Fog(0x030303, 11, 20);
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 60);
  const look = new THREE.Vector3(0.1, 0, 0.35);

  // ---- the table: dark planks, a front edge you can see, the room falling off into black
  const table = new THREE.Mesh(new THREE.PlaneGeometry(17, 11), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [1.4, 8]), color: 0x8a7a6a, roughness: 0.95 }));
  table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(17, 0.35, 0.3), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [2, 0.4]), color: 0x5a4c40, roughness: 0.9 }));
  edge.position.set(0, -0.17, 5.5); edge.receiveShadow = true; scene.add(edge);

  // ---- the board the map is drawn on, with a pale paper rim
  const rim = new THREE.Mesh(new THREE.PlaneGeometry(BOARD + 0.3, BOARD + 0.3), new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.95 }));
  rim.rotation.x = -Math.PI / 2; rim.position.set(0, 0.006, 0); rim.receiveShadow = true; rim.castShadow = true; scene.add(rim);
  const under = document.createElement('canvas'); under.width = 1400; under.height = 1400;
  const underTex = canvasTex(under);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD, BOARD), new THREE.MeshStandardMaterial({ map: underTex, roughness: 0.96 }));
  board.rotation.x = -Math.PI / 2; board.position.set(0, 0.012, 0); board.receiveShadow = true; scene.add(board);

  // ---- the lamp on the right: the safelight hung on a stand, a warm bulb and a red one
  const lamp = new THREE.Group();
  lamp.position.set(4.25, 2.1, 2.3); scene.add(lamp);
  const lampCut = cutout(tex('game/kit/safelight.webp'), 1.25, 0.78, { emissive: 0xff2a1a });
  lampCut.castShadow = false; lamp.add(lampCut);
  // it hangs on a black cord from the dark above
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0x080808 }));
  cord.position.set(4.25, 2.1 + 0.35 + 3, 2.3); scene.add(cord);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(radial()), color: 0xff3020, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(4, 4, 1); lamp.add(glow);
  const target = new THREE.Object3D(); target.position.set(-0.8, 0, -0.2); scene.add(target);
  const warm = new THREE.SpotLight(0xffe0b0, 90, 0, 0.66, 0.8, 1.6);
  warm.position.copy(lamp.position); warm.target = target; warm.castShadow = true;
  warm.shadow.mapSize.set(2048, 2048); warm.shadow.bias = -0.0008; warm.shadow.camera.near = 1; warm.shadow.camera.far = 16;
  scene.add(warm);
  const red = new THREE.SpotLight(0xff2a18, 0, 0, 0.7, 0.6, 1.6);
  red.position.copy(lamp.position); red.target = target; red.castShadow = true;
  red.shadow.mapSize.set(1024, 1024); red.shadow.bias = -0.0008; red.shadow.camera.near = 1; red.shadow.camera.far = 16;
  scene.add(red);
  scene.add(new THREE.HemisphereLight(0x8090a0, 0x100808, 0.3));
  // the cone of light in the air, faint
  const coneLen = lamp.position.distanceTo(target.position);
  const coneGeo = new THREE.ConeGeometry(Math.tan(0.62) * coneLen, coneLen, 48, 1, true);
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
    for (const el of map.querySelectorAll<HTMLImageElement>('img.n-hat')) {
      const hat = cutout(hatTex, 0.82, 0.6);
      layFlat(hat, el.offsetLeft + 40, el.offsetTop + 30, -8, 0.16);
      next.push(hat);
    }
    for (const el of map.querySelectorAll<HTMLElement>('.n-cab, .n-min[title]')) nextHits.push({ el, obj: flatAnchor(el), w: el.offsetWidth / PX, h: el.offsetHeight / PX, up: -1 });
    pinsGroup.clear();
    for (const o of next) pinsGroup.add(o);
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
      box.className = 'room-hit' + (h.up >= 0 ? ' go' : '');
      const tip = h.el.dataset.tip ?? h.el.getAttribute('title') ?? '';
      if (tip) box.title = tip;
      if (h.el.tagName === 'BUTTON') box.addEventListener('click', () => h.el.click());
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
    underTex.needsUpdate = true;
  }

  // ---- redraw when the night screen changes
  let queued = false;
  const queue = (): void => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; void rebuild(); }); };
  // watch only the HUD (where night.ts writes the map), never our own hit boxes
  new MutationObserver(queue).observe(stage.querySelector('#hud') ?? stage, { childList: true, subtree: true });
  void document.fonts?.ready.then(queue);

  // ---- the lamp's red flashes: none at zero Guilt; more often, longer and brighter as it grows
  let flashUntil = 0, flashPeak = 0, nextFlash = performance.now() + 2000;
  const guilt = (): number => Math.max(0, Math.min(1, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--guilt')) || 0));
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
      const corners = h.up >= 0 ? [[-0.52, 0], [0.52, 0], [-0.52, 0.99], [0.52, 0.99]] : [[-h.w / 2, -h.h / 2], [h.w / 2, -h.h / 2], [-h.w / 2, h.h / 2], [h.w / 2, h.h / 2]];
      for (const [cx, cy] of corners) {
        v.set(cx!, cy!, 0);
        if (h.up >= 0) v.applyMatrix4(h.obj.matrixWorld); else { v.set(cx!, -cy!, 0).applyMatrix4(h.obj.matrixWorld); }
        v.project(camera);
        const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      const s = h.box.style; s.left = `${x0}px`; s.top = `${y0}px`; s.width = `${x1 - x0}px`; s.height = `${y1 - y0}px`;
    }
  }

  let shown = false;
  function frame(now: number): void {
    requestAnimationFrame(frame);
    const on = !!stage.querySelector('.night .n-map');
    if (on !== shown) { shown = on; document.documentElement.classList.toggle('room-live', on); }
    if (!on) return;
    const k = lessMotion() ? 0 : 1;
    camera.position.set(0.15 + mx * 0.35 * k, 8.6 - my * 0.25 * k, 6.9 + my * 0.25 * k);
    camera.lookAt(look.x + mx * 0.15 * k, look.y, look.z);
    // hovered stops lift toward you
    for (const h of hits) {
      if (h.up < 0) continue;
      const want = h.obj === hovered ? 1 : 0;
      h.up += (want - h.up) * 0.2;
      h.obj.position.y = 0.02 + h.up * 0.35;
      h.obj.scale.setScalar(1 + h.up * 0.12);
    }
    const r = redNow(now);
    red.intensity = r * 260;
    warm.intensity = 90 * (1 - r * 0.45);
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
