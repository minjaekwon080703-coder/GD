// The 3D table room (UI overhaul, phase 1). Turned on with ?room in the address.
// Kessler looks down at a real table. The night map is laid on it as a board; every stop is a flat
// paper cutout (a print on a pin), the stops you can walk to stand up off the board. One lamp on the
// right throws a cone of warm light; its red bulb flashes for short moments, more often and brighter
// as hidden Guilt grows (none at zero).
//
// The map is not rebuilt here: night.ts still writes it as HTML. This file reads that HTML (where each
// pin, thread and tag sits on the 1280 x 720 map) and mirrors it into the room, then lays invisible
// hit boxes over the cutouts so clicks and hover notes still go to the real buttons.
import { pzArm, pzCanvas } from './hero-pic';
import * as THREE from 'three';
import { KESSLER_ONLY } from '../edition';
import { footstep, sfx } from './audio';
import { hush as murmurHush, idleTick, readNight } from './murmur';
import { FINAL_ART, TEAR_COUNT, tearPts } from './backdrops';
import { PHOTO_LINE, type PhotoState } from '../data/office-signs';
import { NIGHT } from '../data/night';
import { HERE_SIGN } from './night';
import { KEEP_ART } from './screens/reward';
import { CAT_SILL, CAT_SILL_NO_TIP } from '../data/cat';
import { PRESSURE } from '../data/life';

/** Each hero's own map table (Dec 17): how the left-hand things move (scale/shift), how tilted and messy they lie,
 *  and their own notebook, Nerve object and deck. */
const TABLE = {
  kessler: { sx: 1, dx: 0, sz: 1, dz: 0, tilt: 1, mess: 0, book: 'game/kit/notebook.webp', ink: '#1b1b1b', hand: "'Reenie Beanie'", bx: 110, nerve: ['game/kit/matches.webp', 0.5, 1.08], deck: ['game/kit/envelope.webp', 0.95, 1.34] },
  ray: { sx: 1, dx: 0.2, sz: -0.92, dz: 0, tilt: 0, mess: 0, book: 'game/kit/notebook.webp', ink: '#111', hand: "'Courier Prime'", bx: 110, nerve: ['game/ray/cylinder.webp', 0.95, 0.95], deck: ['game/kit/envelope.webp', 0.95, 1.34] },
  nora: { sx: 0.8, dx: 0.6, sz: 0.85, dz: 0, tilt: 0.35, mess: 0, book: 'game/nora/room/ledger-red.webp', ink: '#efe6cf', hand: "'Covered By Your Grace'", bx: 180, nerve: ['game/props/candle.webp', 0.38, 1.32], deck: ['game/nora/room/ledger-green.webp', 0.9, 1.34] },
  john: { sx: 1.05, dx: -0.1, sz: 1.05, dz: 0.1, tilt: 2.4, mess: 0.35, book: 'game/john/room/tally.webp', ink: '#e9e4da', hand: "'Reenie Beanie'", bx: 200, nerve: ['game/john/shot-full.webp', 0.8, 1.0], deck: ['game/john/room/envelope.webp', 1.6, 0.79] },
  pruitt: { sx: 0.55, dx: 0.9, sz: 0.8, dz: -0.3, tilt: 0.15, mess: 0, book: 'game/pruitt/room/signin.webp', ink: '#1b1b1b', hand: "'Reenie Beanie'", bx: 150, nerve: ['game/pruitt/tin.webp', 0.95, 0.89], deck: ['game/pruitt/room/envelope.webp', 1.2, 1.13] },
} as const;
import { RAY_BEDROOM } from '../data/ray-lines';
import { TANK_ROOM } from '../data/john-lines';
import { COUNTING_ROOM } from '../data/nora-lines';
import { ATTORNEY_ROOM } from '../data/pruitt-lines';
import { textLevel } from './textfit';
import { textOf as en } from './util';

// The 3D room is the game now; ?flat shows the old flat screens (for comparison and slow machines).
const ON = !/[?&]flat\b/.test(window.location.search);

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
/** The Kessler-only game leaves the other heroes' pictures out of its files; their rooms are built but never shown, so they get a blank texture. */
const NOT_HERE = /^game\/(ray|nora|john|pruitt)\//;
/** Every picture is loaded and sent to the graphics card once, then shared (the freeze fix, Dec 18): before this each
 *  stop and interrogation loaded its pictures again and never let go of them, so the game hitched more and more as
 *  the night went on. Pass own = true for a copy you will change (repeat/offset) by hand. */
const texCache = new Map<string, THREE.Texture>();
function tex(src: string, repeat?: [number, number], own = false): THREE.Texture {
  const key = `${src}|${repeat ? repeat.join('x') : ''}`;
  const hit = own ? undefined : texCache.get(key);
  if (hit) return hit;
  const t = KESSLER_ONLY && NOT_HERE.test(src) ? new THREE.Texture() : loader.load(src, () => { dirty = true; });
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  if (!own) texCache.set(key, t);
  return t;
}
/** Turns a light up to its own strength or down to dark. Lights are never hidden or removed: that would change the
 *  number of lights every shader is built for, and the whole room would recompile (a freeze of up to a second). */
function lightOn(l: THREE.Light, on: boolean): void { l.intensity = on ? (l.userData.on as number) : 0; }
/** Frees the meshes in a group that is being emptied (their shapes and materials; the shared pictures stay). */
function freeGroup(g: THREE.Object3D): void {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const x of Array.isArray(m.material) ? m.material : [m.material]) x.dispose();
  });
  g.clear();
}
const canvasTex = (c: HTMLCanvasElement): THREE.CanvasTexture => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** The stop counters' and interrogation tables' surfaces (person, Dec 11: every stop its own table and shade). Real
 *  photos (licensed Adobe Stock, ids in art/game/kit/SOURCES.md) packed in one picture, 768 x 384 each, cut apart here. */
const SURF = ['mahogany', 'marble', 'steel', 'felt', 'vintage', 'whitewood', 'grunge', 'scratched', 'bluewood'] as const;
type Surf = typeof SURF[number];
const surfs = new Map<string, THREE.Texture>();
function surf(name: Surf, repeat: [number, number]): THREE.Texture {
  const key = name + repeat.join(',');
  let t = surfs.get(key);
  if (t) return t;
  const c = document.createElement('canvas'); c.width = 768; c.height = 384;
  t = canvasTex(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(...repeat); surfs.set(key, t);
  const tt = t;
  void image('game/back/surfaces.webp').then((im) => { c.getContext('2d')!.drawImage(im, 0, -SURF.indexOf(name) * 384); tt.needsUpdate = true; dirty = true; });
  return t;
}

/** The ceiling over a room: pressed tin papered on (picked Dec 11), a painted wooden border round the edge, one brown water stain. */
function dressCeiling(scene: THREE.Object3D, ceil: THREE.Mesh, r: { WL: number; WR: number; WB: number; WF: number; CEIL: number }): void {
  const W = r.WR - r.WL, D = r.WF - r.WB, cz = (r.WF + r.WB) / 2, cx = (r.WL + r.WR) / 2;
  const mat = ceil.material as THREE.MeshStandardMaterial;
  mat.map = tex('game/ceil/tin.webp', [W / 3.2, D / 2.25]); mat.color.set(0x9a9284); mat.needsUpdate = true;
  const rim = new THREE.MeshStandardMaterial({ map: tex('game/props/box/wood-side.webp', [6, 0.2]), color: 0x5a4a3c, roughness: 0.95, side: THREE.DoubleSide });
  const strip = (w: number, d: number, x: number, z: number): void => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), rim); s.rotation.x = Math.PI / 2; s.position.set(x, r.CEIL - 0.02, z); scene.add(s);
  };
  strip(W, 0.9, cx, r.WB + 0.45); strip(W, 0.9, cx, r.WF - 0.45); strip(0.9, D, r.WL + 0.45, cz); strip(0.9, D, r.WR - 0.45, cz);
  const stain = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.4), new THREE.MeshStandardMaterial({ map: tex('game/ceil/plaster.webp'), color: 0xa89c88, transparent: true, opacity: 0.55, roughness: 1, depthWrite: false, side: THREE.DoubleSide }));
  stain.rotation.set(Math.PI / 2, 0, 0.4); stain.position.set(r.WR - 7, r.CEIL - 0.03, r.WB + 5); scene.add(stain);
}

/** A flat cutout: a plane with a picture that has see-through edges, casting a shadow. */
function cutout(map: THREE.Texture, w: number, h: number, opts: { emissive?: number } = {}): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.4, roughness: 0.92, metalness: 0, side: THREE.DoubleSide,
    ...(opts.emissive ? { emissive: new THREE.Color(opts.emissive), emissiveIntensity: 0 } : {}) }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
/** The black cat (Dec 17): its body is a cutout that casts no shadow (one of the hints), and its eyes are their own
 *  unlit layer, tinted by Guilt from --cat-eye (yellow to orange-red). tintCats() runs every frame. */
const catEyes = new Set<THREE.MeshBasicMaterial>();
let catEyeWas = '';
function catCutout(w: number, h: number): THREE.Mesh {
  const body = cutout(tex('game/props/cat-body.webp'), w, h); body.castShadow = false;
  const mat = new THREE.MeshBasicMaterial({ map: tex('game/props/cat-eyes.webp'), transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(catEyeWas || '#f0d228') });
  const eyes = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); eyes.position.z = 0.004; body.add(eyes); catEyes.add(mat);
  return body;
}
/** The sill cat changes how it sits every 8 s or so (Dec 17): photo, eye layer (hidden when its eyes don't show) and
 *  width (the poses are narrower than the sitting photo). Its feet stay on the sill. */
const SILL_POSES: [string, string, number][] = [
  ['game/props/cat-body.webp', 'game/props/cat-eyes.webp', 324 / 360], ['game/props/cat-side.webp', 'game/props/cat-side-eyes.webp', 293 / 420],
  ['game/props/cat-back.webp', '', 280 / 420], ['game/props/cat-front.webp', 'game/props/cat-front-eyes.webp', 296 / 420],
  ['game/props/cat-yawn.webp', '', 305 / 420], ['game/props/cat-profile.webp', '', 276 / 420],
];
let sillPose = 0, sillNext = 0;
function poseCat(cat: THREE.Mesh, w: number, h: number, now: number): boolean {
  if (now < sillNext) return false;
  const first = sillNext === 0;
  sillNext = now + 7000 + Math.random() * 5000;
  if (first) return false;
  sillPose = (sillPose + 1 + Math.floor(Math.random() * (SILL_POSES.length - 1))) % SILL_POSES.length;
  const [img, eyes, aspect] = SILL_POSES[sillPose]!;
  (cat.material as THREE.MeshStandardMaterial).map = tex(img);
  const e = cat.children[0] as THREE.Mesh, em = e.material as THREE.MeshBasicMaterial;
  e.visible = !!eyes; if (eyes) em.map = tex(eyes);
  cat.scale.x = (aspect * h) / w;
  return true;
}
function tintCats(): boolean {
  const c = document.documentElement.style.getPropertyValue('--cat-eye').trim();
  if (!c || c === catEyeWas) return false;
  catEyeWas = c; for (const m of catEyes) m.color.set(c);
  return true;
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
/** A map pin's card height in table units (104 px wide = 1.04): the print and a two-line label under it. */
const PIN_H = 1.0;
const font = (px: number, fam: string): string => (fam.startsWith('bold ') ? `bold ${px}px ${fam.slice(5)}, 'Courier New', monospace` : `${px}px ${fam}, 'Courier New', monospace`);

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
  // three.js writes display:block on its canvas; clear it so looks.css decides when the room shows (street fights must hide it)
  canvas.style.removeProperty('display');
  stage.insertBefore(canvas, stage.firstChild!.nextSibling);
  const hitLayer = document.createElement('div');
  hitLayer.id = 'room-hits';
  stage.insertBefore(hitLayer, canvas.nextSibling);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030303);
  scene.fog = new THREE.Fog(0x030303, 16, 40);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 60);
  if (import.meta.env.DEV) (window as unknown as { __roomCam: THREE.Camera }).__roomCam = camera;   // for the test scripts

  // ---- the table: dark planks, a front edge you can see, the room falling off into black
  const table = new THREE.Mesh(new THREE.PlaneGeometry(17, 11), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [1.4, 8]), color: 0x8a7a6a, roughness: 0.95 }));
  table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(17, 0.35, 0.3), new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [2, 0.4]), color: 0x5a4c40, roughness: 0.9 }));
  edge.position.set(0, -0.17, 5.5); edge.receiveShadow = true; edge.visible = false; scene.add(edge);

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
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 6.2, 6), new THREE.MeshBasicMaterial({ color: 0x080808 }));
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
  scene.add(new THREE.HemisphereLight(0xe9dcb8, 0x1a140c, 0.62));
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
    const nextCats: typeof cats = [], nextSpots: typeof catSpots = [];
    const next: THREE.Object3D[] = [], nextHits: { el: HTMLElement; obj: THREE.Object3D; w: number; h: number; up: number }[] = [];
    for (const el of map.querySelectorAll<HTMLElement>('.n-pin')) {
      const t = await pinTexture(el);
      if (ticket !== building) return;
      const x = el.offsetLeft + 52, y = el.offsetTop + 38, deg = angleOf(el);
      const card = cutout(t, 1.04, PIN_H);
      const mat = card.material as THREE.MeshStandardMaterial;
      if (el.classList.contains('past')) mat.color.setScalar(0.5);
      else if (el.classList.contains('far')) mat.color.setScalar(0.88);
      const g = new THREE.Group();
      g.add(card);
      if (el.classList.contains('has-cat')) {   // the stray: a small paper cat that wanders along the bottom of that stop's print
        const cat = catCutout(0.36, 0.4); (cat.material as THREE.MeshStandardMaterial).color.copy(mat.color);
        const y0 = el.classList.contains('next') ? 0.2 : -0.3;
        cat.position.set(0.4, y0, 0.02); g.add(cat);
        nextCats.push({ cat, y0, seed: el.offsetLeft * 0.013 + el.offsetTop * 0.007 });
      }
      if (el.classList.contains('next')) {
        // stands up off the board, leaning back on its pin
        card.position.set(0, PIN_H / 2, 0);
        g.position.set(wx(x), 0.02, wz(y + 50));
        g.rotation.set(-Math.PI / 2 + 0.85, -deg * Math.PI / 180, 0, 'YXZ');
        nextHits.push({ el, obj: g, w: 1.04, h: PIN_H, up: 0 });
      } else {
        layFlat(g, x, y + 12, deg, 0.03);
        nextHits.push({ el, obj: g, w: 1.04, h: PIN_H, up: -1 });
      }
      next.push(g);
      if (!el.classList.contains('past')) nextSpots.push({ x: g.position.x, z: g.position.z });
    }
    let nextHat: typeof hatLink = null;
    for (const el of map.querySelectorAll<HTMLElement>('.n-hat')) {
      const sign = HERE_SIGN[el.dataset.hero ?? ''];
      if (ticket !== building) return;
      const hat = sign ? cutout(tex(sign.src), Math.min(0.9, 0.6 * sign.w), Math.min(0.9, 0.6 * sign.w) / sign.w) : cutout(hatTex, 0.82, 0.6);
      layFlat(hat, el.offsetLeft + 52, el.offsetTop + 86, -8, 0.16);   // centred on the stop you are at (it sat a stop-width to the left: playtest Dec 13)
      next.push(hat);
      nextHat = { el, mesh: hat, x: hat.position.x, z: hat.position.z };
    }
    // the minutes on the red strings: their own raised paper tags over the prints, so a standing print never hides them (playtest Dec 13)
    for (const el of map.querySelectorAll<HTMLElement>('.n-min')) {
      const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim(), lie = el.classList.contains('lie');
      const w = Math.max(0.95, text.length * 0.13), m = layAt(paper([text], w, 0.36, { size: 0.27, fam: "bold 'Courier Prime'", bg: lie ? '#9e2a22' : '#f1ebdc', ink: lie ? '#fffaf0' : '#0b0b0b', desk: true }), w, 0.36,
        wx(el.offsetLeft + el.offsetWidth / 2), wz(el.offsetTop + el.offsetHeight / 2), angleOf(el), 0.3);
      next.push(m);
    }
    for (const el of map.querySelectorAll<HTMLElement>('.n-cab, .n-min[title]')) nextHits.push({ el, obj: flatAnchor(el), w: el.offsetWidth / PX, h: el.offsetHeight / PX, up: -1 });
    const scr = map.closest<HTMLElement>('.night');
    if (scr) await props(scr, next, nextHits);
    if (ticket !== building) return;
    pinsGroup.clear(); dirty = true;
    for (const o of next) pinsGroup.add(o);
    hatLink = nextHat; cats = nextCats; catSpots = nextSpots;
    setHits(nextHits);
  }

  /** The stray cat: walks a few steps along the print, sits a while, hops now and then. Paper, so it slides, bobs and flips. */
  let cats: { cat: THREE.Mesh; y0: number; seed: number }[] = [];
  /** Where tonight's prints lie on the table (not the ones behind you): the stops the black cat wanders between. */
  let catSpots: { x: number; z: number }[] = [];
  function catStep(now: number): boolean {
    if (!cats.length) return false;
    for (const c of cats) {
      const t = now / 1000 + c.seed * 10, cyc = t % 14;                 // 14 s: walk left, sit, walk right, sit
      const walkL = Math.min(1, Math.max(0, cyc / 3)), walkR = Math.min(1, Math.max(0, (cyc - 7) / 3));
      const ease = (k: number): number => k * k * (3 - 2 * k);
      const x = 0.4 - ease(walkL) * 0.8 + ease(walkR) * 0.8;
      const walking = (cyc < 3) || (cyc >= 7 && cyc < 10);
      const hop = cyc > 5 && cyc < 5.5 ? Math.sin((cyc - 5) * 2 * Math.PI) * 0.12 : 0;   // one little hop while it sits on the left
      c.cat.position.x = x;
      c.cat.position.y = c.y0 + (walking ? Math.abs(Math.sin(t * 9)) * 0.03 : Math.sin(t * 1.6) * 0.006) + Math.max(0, hop);
      c.cat.rotation.z = walking ? Math.sin(t * 9) * 0.07 : Math.sin(t * 0.8) * 0.03;
      c.cat.scale.x = cyc < 7 ? 1 : -1;                                   // turn round to walk back
    }
    return true;
  }

  function flatAnchor(el: HTMLElement): THREE.Object3D {
    const o = new THREE.Object3D();
    layFlat(o, el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2, 0, 0.02);
    o.updateMatrixWorld();
    return o;
  }

  function useHit(h: { el: HTMLElement; obj: THREE.Object3D; up: number }): void {
    const go = h.up >= 0 && !h.el.classList.contains('off');
    grabThen(h.obj, () => { if (go) startDive(h.obj); h.el.click(); }, go ? h.obj : undefined);
  }
  function setHits(list: { el: HTMLElement; obj: THREE.Object3D; w: number; h: number; up: number }[]): void {
    hitLayer.textContent = '';
    hits = list.map((h) => {
      const box = document.createElement('div');
      box.className = 'room-hit' + (h.up >= 0 || h.el.tagName === 'BUTTON' ? ' go' : '');
      const tip = h.el.dataset.tip ?? h.el.getAttribute('title') ?? '';
      if (tip) box.title = tip;
      if (h.el.tagName === 'BUTTON') box.addEventListener('click', () => useHit(h));
      box.addEventListener('mouseenter', () => { hovered = h.obj; });
      box.addEventListener('mouseleave', () => { if (hovered === h.obj) hovered = null; });
      hitLayer.appendChild(box);
      return { ...h, box };
    });
  }

  async function pinTexture(el: HTMLElement): Promise<THREE.Texture> {
    const src = el.querySelector('img')?.getAttribute('src') ?? '';
    const down = el.classList.contains('down'), label = el.querySelector('em')?.textContent ?? '', name = el.querySelector('.nm')?.textContent ?? '';
    const ev = !!el.querySelector('.q.ev');
    const key = `${src}|${down}|${label}|${name}|${ev}`;
    let p = pinTex.get(key);
    if (!p) {
      p = (async () => {
        const S = 4, c = document.createElement('canvas'); c.width = 104 * S; c.height = Math.round(PIN_H * 100) * S;
        const g = c.getContext('2d')!; g.scale(S, S);
        const im = await image(src);
        g.drawImage(im, 0, 0, 104, 77);
        if (down) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, 104, 77); g.fillStyle = '#c9c9c9'; g.font = font(44, "'Top Secret'"); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 52, 40); }
        if (ev) { g.fillStyle = '#f4eedd'; g.shadowColor = '#000'; g.shadowBlur = 24; g.font = font(62, "'Top Secret'"); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 52, 41); g.fillText('?', 52, 41); g.shadowBlur = 0; } // a random event
        if (name) { g.fillStyle = '#1b1b1b'; g.font = font(14, "'28 Days Later'"); g.textAlign = 'center'; g.textBaseline = 'middle'; wrap(g, name, 52, 38, 92, 15); }
        // the pin head
        const r = g.createRadialGradient(50, 3, 0.5, 52, 5, 5); r.addColorStop(0, '#9a9a9a'); r.addColorStop(1, '#222'); g.fillStyle = r; g.beginPath(); g.arc(52, 5, 4.5, 0, Math.PI * 2); g.fill();
        // the label strip under the print: big dark type on bright paper, so it reads under the lamp (Dec 12).
        // A long name goes on two lines rather than shrinking; the strip ends where the old one did and runs up over
        // the bottom of the print, so the row above never hides it.
        let size = 17;
        g.font = `bold ${font(size, "'Boston Traffic'")}`;
        let lines = [label];
        if (g.measureText(label).width > 98 && label.includes(' ')) {
          const words = label.split(' '), cut = Math.ceil(words.length / 2);
          lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
          size = 14; g.font = `bold ${font(size, "'Boston Traffic'")}`;
        }
        const tw = Math.min(104, Math.max(...lines.map((l) => g.measureText(l).width)) + 12), th = lines.length * (size + 2) + 6, top = 97 - th;
        g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5;
        g.fillStyle = '#efe9da'; g.fillRect(52 - tw / 2, top, tw, th); g.restore();
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.8; g.strokeRect(52 - tw / 2 + 0.4, top + 0.4, tw - 0.8, th - 0.8);
        g.fillStyle = '#050505'; g.textAlign = 'center'; g.textBaseline = 'middle';
        lines.forEach((l, i) => g.fillText(l, 52, top + 3 + (size + 2) * (i + 0.5) + 0.5, 100));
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
  function paper(lines: string[], w: number, h: number, o: { size?: number; fam?: string; bg?: string; ink?: string; align?: CanvasTextAlign; desk?: boolean; kit?: 'tab' | 'tag'; dim?: boolean } = {}): THREE.Texture {
    const grow = o.desk ? [1, 1.1, 1.2][textLevel()] ?? 1 : 1; // the desk's HUD slips follow TEXT SIZE
    const kitIm = o.kit ? PAPER_KIT[o.kit] : undefined, kitReady = !!kitIm?.complete && kitIm.naturalWidth > 0;
    const key = JSON.stringify([lines, w, h, o, grow, kitReady]);
    let t = paperCache.get(key);
    if (t) return t;
    const S = 160, c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S);
    const g = c.getContext('2d')!;
    if (kitIm && kitReady) {
      // real paper (paper-kit.css): the scan's edges kept, its middle stretched to the slip's size
      const [st, sr, sb, sl] = o.kit === 'tab' ? [26, 44, 6, 30] : [14, 12, 14, 72];
      const k = c.height / kitIm.naturalHeight;
      nine(g, kitIm, [st, sr, sb, sl], [st * k, sr * k, sb * k, sl * k], c.width, c.height);
      if (o.dim) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
      const size = Math.min((o.size ?? 0.2) * grow * S, c.height * 0.62);
      const left = o.kit === 'tag' ? sl * k * 0.95 : 0;
      g.fillStyle = o.ink ?? '#141210'; g.font = font(size, o.fam ?? "'Boston Traffic'"); g.textBaseline = 'middle'; g.textAlign = 'center';
      g.fillText(lines.join(' '), left + (c.width - left) / 2, c.height * (o.kit === 'tab' ? 0.58 : 0.52), c.width - left - size * 0.4);
      t = canvasTex(c); paperCache.set(key, t);
      return t;
    }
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
    const size = Math.min((o.size ?? 0.2) * grow, h * 0.8 / Math.max(1, lines.length) / 1.1) * S;
    g.fillStyle = o.ink ?? '#141414'; g.font = font(size, o.fam ?? "'Boston Traffic'"); g.textBaseline = 'middle'; g.textAlign = o.align ?? 'center';
    const x = (o.align ?? 'center') === 'center' ? cw / 2 : size * 0.6;
    lines.forEach((l, i) => g.fillText(l, x, ch / 2 + (i - (lines.length - 1) / 2) * size * 1.25, cw - size));
    t = canvasTex(c); paperCache.set(key, t);
    return t;
  }
  /** Lay something flat at table point (x, z), turned by deg; returns the mesh. */
  function layAt(t: THREE.Texture, w: number, h: number, x: number, z: number, deg: number, lift = 0.02): THREE.Mesh {
    const m = cutout(t, w, h);
    m.rotation.set(-Math.PI / 2, 0, -deg * Math.PI / 180); m.position.set(x, lift, z);
    return m;
  }
  const strip = (el: Element | null): string => (el?.textContent ?? '').replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();
  const stripEn = (el: Element | null): string => en(el).replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();   // the English, for finding things by word

  async function props(scr: HTMLElement, out: THREE.Object3D[], hit: { el: HTMLElement; obj: THREE.Object3D; w: number; h: number; up: number }[]): Promise<void> {
    const side = scr.querySelector<HTMLElement>('.n-side');
    if (!side) return;
    const notes = [...side.querySelectorAll<HTMLElement>(':scope > .sc')].map((e) => ({ e, t: strip(e), en: stripEn(e) }));
    const find = (word: string): { e: HTMLElement; t: string; en: string } | undefined => notes.find((n) => n.en.startsWith(word));
    const L = -5.0;   // the left of the table
    // each hero lays out their own table (Dec 17): Ray squares things up and keeps the clock nearest him,
    // Nora keeps it close and straight, John's is a mess, Pruitt stacks his papers in a tidy column
    const who = (scr.dataset.hero ?? scr.querySelector<HTMLElement>('[data-hero]')?.dataset.hero ?? 'kessler') as keyof typeof TABLE;
    const T = TABLE[who] ?? TABLE.kessler;
    const jit = (x: number, z: number): number => T.mess ? (Math.sin(x * 12.9898 + z * 78.233) * 43758.5453 % 1) * T.mess : 0;
    const lay = (t: THREE.Texture, w: number, h: number, x: number, z: number, deg: number, lift = 0.02): THREE.Mesh =>
      x > 0 ? layAt(t, w, h, x + jit(x, z), z + jit(z, x), deg * Math.max(1, T.tilt), lift)   // the right-hand things stay put (only John's lie messier)
        : layAt(t, w, h, (x - L) * T.sx + L + T.dx + jit(x, z), z * T.sz + T.dz + jit(z, x), deg * T.tilt + jit(x + z, 1) * 20, lift);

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
      g.position.set((L - 0.3 - L) * T.sx + L + T.dx, 0.02, -2.9 * T.sz + T.dz); g.rotation.set(-0.55, 0.25 * T.tilt + jit(1, 2), 0, 'YXZ');
      out.push(g);
      hit.push({ el: clockEl, obj: g, w: 1.5, h: 1.5, up: -2 });
      const tag = lay(paper([time], 1.3, 0.38, { size: 0.29, desk: true, fam: "'Top Secret'" }), 1.3, 0.38, L - 0.3, -1.9, -2);
      out.push(tag);
    }
    // the 3:15 and 6:00 countdowns, typed on slips beside the clock
    const crane = find('3:15'), dawn = find('6:00');
    if (crane) { const m = lay(paper([crane.t], 2.1, 0.46, { size: 0.33, desk: true, bg: crane.e.classList.contains('lie') ? '#8c2a26' : undefined, ink: crane.e.classList.contains('lie') ? '#e8e2d6' : undefined }), 2.1, 0.46, L + 1.6, -3.05, 3); out.push(m); hit.push({ el: crane.e, obj: m, w: 2.1, h: 0.46, up: -1 }); }
    if (dawn) { const m = lay(paper([dawn.t], 2.1, 0.46, { size: 0.33, desk: true }), 2.1, 0.46, L + 1.55, -2.5, -2); out.push(m); hit.push({ el: dawn.e, obj: m, w: 2.1, h: 0.46, up: -1 }); }

    // Heat (Dec 18, playtest: "show heat on the table another way than a note"): a row of five police signal lamps on a
    // black tin plate. Each point of Heat lights one (Dec 19: a dull, washed-out red, not neon); the word for how hot it is sits on a typed strip under them.
    const notice = side.querySelector<HTMLElement>('.n-notice');
    if (notice) {
      const pips = notice.querySelectorAll('.pips em').length;
      const lit = pips ? notice.querySelectorAll('.pips em.on').length : Math.ceil(Number(strip(notice.querySelector('b')) || 0) / 2);
      const word = strip(notice.querySelector('i'));
      const key = `lamps|${lit}|${word}`;
      let t = paperCache.get(key);
      if (!t) {
        const c = document.createElement('canvas'); c.width = 900; c.height = 400; const g = c.getContext('2d')!;
        // the plate
        const pl = g.createLinearGradient(0, 0, 0, 300); pl.addColorStop(0, '#2b2724'); pl.addColorStop(1, '#141210');
        g.fillStyle = pl; g.beginPath(); g.roundRect(8, 8, 884, 270, 26); g.fill();
        g.strokeStyle = '#5b544c'; g.lineWidth = 6; g.stroke();
        for (const [x, y] of [[34, 34], [866, 34], [34, 252], [866, 252]]) { g.fillStyle = '#7c746a'; g.beginPath(); g.arc(x!, y!, 9, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#cfc6b2'; g.font = font(44, "'Top Secret'"); g.textBaseline = 'top'; g.fillText('HEAT', 40, 22);
        for (let k = 0; k < 5; k++) {
          const x = 120 + k * 165, y = 170, on = k < lit;
          if (on) { const halo = g.createRadialGradient(x, y, 20, x, y, 95); halo.addColorStop(0, 'rgba(140,100,90,.22)'); halo.addColorStop(1, 'rgba(120,50,40,0)'); g.fillStyle = halo; g.fillRect(x - 95, y - 95, 190, 190); }
          g.fillStyle = '#0a0908'; g.beginPath(); g.arc(x, y, 62, 0, Math.PI * 2); g.fill();
          const gl = g.createRadialGradient(x - 18, y - 22, 6, x, y, 56);
          if (on) { gl.addColorStop(0, '#ddd4c8'); gl.addColorStop(0.3, '#7f5a52'); gl.addColorStop(1, '#35221e'); } else { gl.addColorStop(0, '#5a524e'); gl.addColorStop(0.3, '#312a28'); gl.addColorStop(1, '#171312'); }
          g.fillStyle = gl; g.beginPath(); g.arc(x, y, 54, 0, Math.PI * 2); g.fill();
          g.strokeStyle = on ? 'rgba(230,210,195,.22)' : 'rgba(255,255,255,.08)'; g.lineWidth = 3; for (let r = 18; r < 54; r += 12) { g.beginPath(); g.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.6); g.stroke(); }
        }
        // the typed strip under the plate
        g.fillStyle = '#e9e2cf'; g.fillRect(60, 300, 780, 84); g.fillStyle = '#111'; g.font = `bold ${font(46, "'Courier Prime'")}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(word, 450, 344, 740);
        t = canvasTex(c); paperCache.set(key, t);
      }
      const m = lay(t, 2.4, 1.07, L + 0.1, -0.85, -2); out.push(m); hit.push({ el: notice, obj: m, w: 2.4, h: 1.07, up: -1 });
    }

    // the notebook: loop and row written in it; clicking it opens the night's notebook
    const loop = find('LOOP'), row = find('ROW');
    const nbBtn = side.querySelector<HTMLElement>('[data-what="n-log"]');
    {
      const key = `nb|${who}|${loop?.t}|${row?.t}`;
      let t = paperCache.get(key);
      if (!t) {
        const c = document.createElement('canvas'); c.width = 720; c.height = 551; const g = c.getContext('2d')!;
        g.drawImage(await image(T.book), 0, 0, 720, 551);
        g.fillStyle = T.ink; g.font = font(64, T.hand); g.textBaseline = 'middle';
        g.fillText(`Loop ${(loop?.en ?? '').replace('LOOP ', '')}`, T.bx, 250); g.fillText(`Row ${(row?.en ?? '').replace('ROW ', '')}`, T.bx, 340);
        t = canvasTex(c); paperCache.set(key, t);
      }
      const m = lay(t, 2.0, 1.53, L - 0.1, 0.85, 3); out.push(m);
      if (nbBtn) hit.push({ el: nbBtn, obj: m, w: 2.0, h: 1.53, up: -1 });
    }

    // cash: the bills, with the amount on the paper band round them
    const cash = find('CASH');
    if (cash) {
      const bills = lay(img('game/map/bills.webp'), 1.5, 0.9, L - 0.35, 2.6, -6, 0.03); out.push(bills);
      const band = lay(paper([cash.t.replace('CASH ', '')], 0.9, 0.42, { size: 0.28, desk: true, fam: "'Top Secret'", kit: 'tag' }), 0.9, 0.42, L - 0.2, 2.75, -6, 0.05); out.push(band);
      hit.push({ el: side.querySelector<HTMLElement>('.n-cash') ?? cash.e, obj: bills, w: 1.5, h: 0.9, up: -1 });
    }
    // nerve: the matchbook, with the count written on it
    const nerve = find('NERVE');
    if (nerve) {
      // further in from the table's edge and bigger, so the screen's edge never cuts it (playtest Dec 13)
      const mb = lay(img(T.nerve[0]), T.nerve[1], T.nerve[2], L + 1.75, 2.45, 12, 0.03); out.push(mb);
      const tag = lay(paper([nerve.t], 1.4, 0.42, { size: 0.3, desk: true, fam: "bold 'Courier Prime'", bg: '#efe9da', ink: '#0b0b0b' }), 1.4, 0.42, L + 2.05, 3.2, -3); out.push(tag);
      hit.push({ el: nerve.e, obj: mb, w: T.nerve[1], h: T.nerve[2], up: -1 });
    }
    // wounds and coffee, when there are any: slips under the notebook
    let z = 1.9;
    for (const word of ['WOUNDS', 'NERVE UP', 'FREE WALKS', 'FOLLOWED']) {
      const n = find(word); if (!n) continue;
      const lie = n.e.classList.contains('lie');
      const m = lay(paper([n.t], 1.25, 0.32, { size: 0.22, desk: true, bg: lie ? '#8c2a26' : undefined, ink: lie ? '#e8e2d6' : undefined }), 1.25, 0.32, L + 1.12, z, 2, 0.06); out.push(m); // over the matchbook, so its corner never hides the number
      hit.push({ el: n.e, obj: m, w: 1.25, h: 0.32, up: -1 }); z += 0.38;
    }

    // keepsakes: each one's own picture (Dec 18: every keepsake has one now), a labelled tag only if one is missing
    const right = 5.1;
    const keeps = [...side.querySelectorAll<HTMLElement>('.n-keep')];
    keeps.forEach((k, i) => {
      const name = strip(k), pic = /LIGHTER/.test(name) ? 'game/kit/lighter.webp' : KEEP_ART[k.dataset.k ?? ''];
      const x = right + (i % 2) * 0.9, zz = 2.2 + Math.floor(i / 2) * 1.0;
      const w = /LIGHTER/.test(name) ? 0.45 : 0.75, h = /LIGHTER/.test(name) ? 0.8 : 0.75;
      const m = pic ? lay(img(pic), w, h, x, zz, i % 2 ? 14 : -10, 0.03)
        : lay(paper([name], 1.2, 0.3, { size: 0.2, desk: true }), 1.2, 0.3, x, zz, i % 2 ? 4 : -4);
      out.push(m); hit.push({ el: k, obj: m, w: pic ? w : 1.2, h: pic ? h : 0.3, up: -1 });
    });
    // pockets: what you carry, as tags you click to use
    [...side.querySelectorAll<HTMLElement>('[data-act="n-item"]')].forEach((b, i) => {
      const m = lay(paper([strip(b)], 1.25, 0.32, { size: 0.22, desk: true, kit: 'tab', dim: b.classList.contains('off') }), 1.25, 0.32, right + 0.3, -3.6 + i * 0.42, i % 2 ? 2 : -2);
      out.push(m); hit.push({ el: b, obj: m, w: 1.25, h: 0.32, up: -1 });
    });
    // the deck: the envelope; the rest of the tools as tags along the table's front edge
    const deck = side.querySelector<HTMLElement>('[data-what="n-deck"]');
    if (deck) { const m = layAt(img(T.deck[0]), T.deck[1], T.deck[2], right + 0.55, -1.3, 8 * T.tilt, 0.03); out.push(m); hit.push({ el: deck, obj: m, w: T.deck[1], h: T.deck[2], up: -1 });
      out.push(lay(paper(['DECK'], 0.7, 0.26, { size: 0.19, desk: true, kit: 'tab' }), 0.7, 0.26, right + 0.55, -0.4, -3, 0.05)); }
    // Dec 18 (playtest: "the 3D room doesn't have much purpose"): the case board, the notebook's PAUSE and QUIT left the
    // table. You walk to the wall for the board and to the door for pause, settings and quit. HELP stays to hand.
    const tools: [string, string][] = [['[data-what="help"]', 'HELP']];
    tools.forEach(([sel, name], i) => {
      const b = side.querySelector<HTMLElement>(sel); if (!b) return;
      const w = 0.4 + name.length * 0.14;
      const m = lay(paper([name], w, 0.42, { size: 0.29, desk: true, kit: 'tab', dim: name === 'QUIT' }), w, 0.42, right + 0.2 + (i % 2) * 1.5, 0.2 + Math.floor(i / 2) * 0.6, i % 2 ? 3 : -2);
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
    for (const el of map.querySelectorAll<HTMLElement>('.n-thread')) {
      const a = angleOf(el) * Math.PI / 180, x0 = el.offsetLeft, y0 = el.offsetTop, len = el.offsetWidth;
      g.strokeStyle = el.classList.contains('red') ? '#9c2b24' : 'rgba(225,220,210,.75)'; g.lineWidth = el.classList.contains('red') ? 3.5 : 2.4;
      g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 3; g.shadowOffsetY = 2;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * len, y0 + Math.sin(a) * len); g.stroke();
      g.shadowColor = 'transparent';
    }
    for (const el of map.querySelectorAll<HTMLElement>(':scope > .sc')) {
      const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      if (!text || el.classList.contains('n-min')) continue;   // the minutes are raised tags of their own (rebuild)
      g.save(); g.translate(el.offsetLeft, el.offsetTop); g.rotate(angleOf(el) * Math.PI / 180);
      const big = el.classList.contains('n-min');   // the minutes on the red strings: big and bold (playtest Dec 13: hard to see)
      g.font = big ? `bold ${font(24, "'Courier Prime'")}` : font(17, "'Boston Traffic'");
      const w = g.measureText(text).width + 18, th = big ? 36 : 28;
      g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 4; g.shadowOffsetY = 3;
      g.fillStyle = el.classList.contains('lie') ? '#9e2a22' : '#ece6d6'; g.fillRect(0, 0, w, th);
      g.shadowColor = 'transparent';
      if (big) { g.strokeStyle = '#141414'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, th - 2); }
      g.fillStyle = el.classList.contains('lie') ? '#fffaf0' : '#0b0b0b'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, 9, th / 2 + 1);
      g.restore();
    }
    for (const el of map.querySelectorAll<HTMLElement>('.n-cab img')) { const im = await image(el.getAttribute('src')!); const b = el.parentElement!; g.drawImage(im, b.offsetLeft, b.offsetTop, 54, 30); }
    underTex.needsUpdate = true; dirty = true;
  }

  // ---- the whole darkroom, walkable. The table stands in the middle; the case board hangs on the back wall, the sink runs
  // along the left wall, the door is in the right wall, a shelf and a window are on the front wall behind you.
  const FLOOR = -3.2, CEIL = 8.8, WL = -15, WR = 15, WB = -10.5, WF = 13;
  const wallMat = (rx: number, ry: number): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ map: tex('game/back/studio-wall.webp', [rx, ry]), color: 0x6a6258, roughness: 0.97 });
  const plankMat = (rx: number, ry: number, color: number): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ map: tex('game/back/planks.webp', [rx, ry]), color, roughness: 0.9 });
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number): THREE.Mesh => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(WR - WL, WF - WB), plankMat(3, 12, 0x2a241e));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR, (WF + WB) / 2); floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(WR - WL, WF - WB), new THREE.MeshStandardMaterial({ color: 0x0c0a08, roughness: 1 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, (WF + WB) / 2); scene.add(ceil);
  dressCeiling(scene, ceil, { WL, WR, WB, WF, CEIL });
  const RH = CEIL - FLOOR, MID = (CEIL + FLOOR) / 2;
  const wall = (w: number, x: number, z: number, ry: number): THREE.Mesh => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wallMat(w / 9, 1.2)); m.position.set(x, MID, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
  const walls = [wall(WR - WL, 0, WB, 0), wall(WR - WL, 0, WF, Math.PI), wall(WF - WB, WL, (WF + WB) / 2, Math.PI / 2), wall(WF - WB, WR, (WF + WB) / 2, -Math.PI / 2)];
  // the table is a real table now: a thick top and four legs
  const tableMat = plankMat(2, 1, 0x4a3e34);
  { // all card: a skirt hanging from each edge of the top with a pale cut edge, and four flat legs
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcfc4a8, roughness: 1, side: THREE.DoubleSide });
    const skirtMat = tableMat.clone(); skirtMat.side = THREE.DoubleSide;
    for (const [w, x, z, ry] of [[17, 0, 5.5, 0], [17, 0, -5.5, Math.PI], [11, 8.5, 0, Math.PI / 2], [11, -8.5, 0, -Math.PI / 2]] as const) {
      const sk = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.5), skirtMat); sk.position.set(x, -0.25, z); sk.rotation.y = ry; sk.receiveShadow = true; scene.add(sk);
      const ed = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.05), rimMat); ed.position.set(x * 1.001, -0.025, z * 1.001); ed.rotation.y = ry; scene.add(ed);
    }
    for (const [x, z] of [[-8, -5], [8, -5], [-8, 5], [8, 5]] as const) {
      const leg = new THREE.Mesh(new THREE.PlaneGeometry(0.6, -FLOOR - 0.5), skirtMat); leg.position.set(x, (FLOOR - 0.5) / 2, z); leg.castShadow = true; scene.add(leg);
      const lr = new THREE.Mesh(new THREE.PlaneGeometry(0.68, -FLOOR - 0.5), rimMat); lr.position.set(x, (FLOOR - 0.5) / 2, z - 0.01); scene.add(lr);
    }
  }

  // the case board on the back wall
  const CB = new THREE.Vector3(0, 3.7, WB + 0.08);
  box(11.9, 6.8, 0.12, plankMat(3, 0.5, 0x9a8a74), CB.x, CB.y, CB.z);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 6.4), new THREE.MeshStandardMaterial({ map: tex('game/map/board.webp'), color: 0xc4bcae, roughness: 0.98 }));
  cb.position.set(CB.x, CB.y, CB.z + 0.07); scene.add(cb);

  // the sink along the left wall: counter, three trays, prints drying on a line above
  const SX = WL + 1.2;
  const counter = box(2.4, -FLOOR + 0.1, 9, plankMat(1, 3, 0x3a322a), SX, (FLOOR + 0.1) / 2, 0); counter.material = new THREE.MeshBasicMaterial({ visible: false });   // stand-in: the sink's papered body below shows instead
  const sink = new THREE.Group(); scene.add(sink);
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x9c968c, roughness: 0.6 });
  const bath = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.12, metalness: 0.1 });
  for (const z of [-2.6, 0, 2.6]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 2.2), trayMat); tray.position.set(SX + 0.2, 0.2, z); sink.add(tray);
    const liquid = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), bath); liquid.rotation.x = -Math.PI / 2; liquid.position.set(SX + 0.2, 0.31, z); sink.add(liquid);
  }
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 10, 6), new THREE.MeshBasicMaterial({ color: 0x0c0c0c }));
  line.rotation.x = Math.PI / 2; line.position.set(WL + 0.3, 3.6, 0); sink.add(line);
  ['pub', 'diner', 'waterfront', 'jazz-club', 'studio', 'chapel', 'hotel-bar'].forEach((name, i) => {
    const z = -3.9 + i * 1.3, sag = Math.sin((i / 6) * Math.PI) * 0.12;
    const print = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.78), new THREE.MeshStandardMaterial({ map: tex(`game/map/print-${name}.webp`), roughness: 0.6, side: THREE.DoubleSide }));
    print.rotation.set(0, Math.PI / 2, (i % 2 ? 1 : -1) * 0.04); print.position.set(WL + 0.35, 3.2 - sag, z); sink.add(print);
    const clip = cutout(tex('game/kit/clip.webp'), 0.22, 0.26); clip.rotation.y = Math.PI / 2; clip.position.set(WL + 0.38, 3.6 - sag, z); sink.add(clip);
  });

  // the door in the right wall, your coat and hat on the hook beside it
  const DZ = -1.6;
  const NORA_SAFE = 'His safe. I know the combination. He thinks I don\u2019t.';
  const doorG = new THREE.Group(); scene.add(doorG);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 9.0, 3.8), plankMat(0.8, 1.4, 0x4a3c30)); door.position.set(WR - 0.08, FLOOR + 4.5, DZ); doorG.add(door);
  const jamb = new THREE.MeshStandardMaterial({ color: 0x1e1812, roughness: 0.9 });
  for (const dz of [-2.02, 2.02]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.2, 9.2, 0.25), jamb); j.position.set(WR - 0.1, FLOOR + 4.6, DZ + dz); doorG.add(j); }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 4.3), jamb); lintel.position.set(WR - 0.1, FLOOR + 9.15, DZ); doorG.add(lintel);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.35, metalness: 0.6 }));
  knob.position.set(WR - 0.2, FLOOR + 4.1, DZ + 1.5); doorG.add(knob);
  const sign = cutout(paper(['DARKROOM', 'KEEP OUT'], 2.0, 0.95, { size: 0.3 }), 2.0, 0.95);
  sign.rotation.set(0, -Math.PI / 2, 0.03); sign.position.set(WR - 0.16, FLOOR + 6.6, DZ); doorG.add(sign);
  const coat = cutout(tex('game/kessler/coat.webp'), 3.0, 2.64); coat.rotation.y = -Math.PI / 2; coat.position.set(WR - 0.1, FLOOR + 5.4, DZ + 3.6); doorG.add(coat);
  const hat = cutout(tex('game/kessler/hat.webp'), 1.5, 1.1); hat.rotation.y = -Math.PI / 2; hat.position.set(WR - 0.12, FLOOR + 7.3, DZ + 3.6); doorG.add(hat);

  // the front wall, behind you at the table: a window onto the wet street, a shelf with the night's leftovers
  const win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshStandardMaterial({ map: tex('game/back/streetlamp.webp'), color: 0x8a8478, emissive: 0x1c1a16, roughness: 0.3 }));
  win.rotation.y = Math.PI; win.position.set(-4, 3.2, WF - 0.05); scene.add(win);
  const winJambs = ([[4.6, 0.2, -4, 4.9], [4.6, 0.2, -4, 1.5], [0.2, 3.6, -6.2, 3.2], [0.2, 3.6, -1.8, 3.2], [4.4, 0.08, -4, 3.2]] as const).map(([w, h, x, y]) => { const m = box(w, h, 0.18, jamb, x, y, WF - 0.12); return { m, dx: x + 4, dy: y - 3.2 }; });
  const placeWin = (x: number, y: number): void => { win.position.set(x, y, WF - 0.05); for (const j of winJambs) j.m.position.set(x + j.dx, y + j.dy, WF - 0.12); blinds.position.set(x, y, WF - 0.17); shadow.position.set(x, y, WF - 0.24); };
  box(5, 0.16, 1, plankMat(2, 0.4, 0x4a3e34), 5.5, 1.6, WF - 0.5);
  const shelfStuff: [string, number, number, number][] = [];
  for (const [src, w, h, x] of shelfStuff) { const m = cutout(tex(src), w, h); m.rotation.y = Math.PI; m.position.set(x, 1.68 + h / 2, WF - 0.55); scene.add(m); }

  // KEPT FREE for later hidden things and puzzles (asked for Dec 10): the front right corner (x 8..14, z 6..12), the wall
  // right of the door, the right half of the shelf, and the floor under the table. Don't fill them with decor.
  // ---- the rest of the room, so it doesn't stand empty. You can look at each of these with E; they only talk.
  const looks: { obj: THREE.Object3D; name: string; line: string; play?: () => void }[] = [];
  // small one-shot animations: each runs for its time, then is dropped (nothing moves while nobody touches anything)
  const tweens: { t0: number; dur: number; fn: (k: number) => void }[] = [];
  const anim = (dur: number, fn: (k: number) => void): void => { if (lessMotion()) { fn(1); dirty = true; return; } tweens.push({ t0: performance.now(), dur, fn }); };
  const there = (k: number): number => Math.sin(Math.min(1, k) * Math.PI);          // out and back
  /** A pinned paper flicked by a finger: it swings on its clip and settles. */
  const flick = (o: THREE.Object3D): void => { const z0 = o.rotation.z; anim(900, (k) => { o.rotation.z = z0 + Math.sin(k * Math.PI * 4) * 0.12 * (1 - k); }); };
  const pinned = (src: string, w: number, h: number, x: number, y: number, z: number, ry: number, tilt = 0): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex(src), roughness: 0.7 }));
    m.position.set(x, y, z); m.rotation.set(0, ry, tilt); scene.add(m);
    const c = cutout(tex('game/kit/clip.webp'), 0.24, 0.28); c.position.set(0, h / 2 + 0.02, 0.02); m.add(c);
    return m;
  };
  // back wall, either side of the case board: old jobs you kept
  looks.push({ obj: pinned('game/cards/photo-pier.webp', 2.3, 1.4, -9.2, 4.6, WB + 0.05, 0, 0.03), name: 'An old print: the pier', line: 'Your first paid job. The man in it never paid.' });
  looks.push({ obj: pinned('game/cards/photo-alley.webp', 2.1, 1.4, -9.6, 2.4, WB + 0.05, 0, -0.04), name: 'An old print: an alley', line: 'Shot it in the rain. You still can\'t say whose alley.' });
  looks.push({ obj: pinned('game/cards/photo-two-men.webp', 2.2, 1.6, 9.3, 4.4, WB + 0.05, 0, -0.02), name: 'An old print: two men talking', line: 'They didn\'t know you were there. That was the point.' });
  looks.push({ obj: pinned('game/cards/paper-newsprint.webp', 1.4, 2.1, 9.6, 1.6, WB + 0.05, 0, 0.05), name: 'A newspaper page', line: 'Yesterday\'s paper. Nothing in it about you. Yet.' });
  // left wall above the sink: clippings
  looks.push({ obj: pinned('game/title/clipping-photo.webp', 1.1, 1.0, WL + 0.05, 5.3, -2.2, Math.PI / 2, 0.04), name: 'A clipping', line: 'A face from the society page. You cut it out for a reason you forgot.' });
  looks.push({ obj: pinned('game/title/bay-bridge.webp', 1.3, 1.05, WL + 0.05, 5.4, 2.4, Math.PI / 2, -0.05), name: 'A clipping: the bridge', line: 'The bridge in fog. The city looks better when you can\'t see it.' });
  // ---- the shaving mirror above the sink (Kessler's office only, Dec 19): his own face at first; as Guilt rises it
  // takes a red cast and a crack, then his old self moves a beat late and talks back, and at the worst you catch the
  // old self from the corner of your eye (turned the wrong way, closer) until you look straight at it.
  // The bust in it is cut from the old self's own puppet pieces (art/game/kessler/mirror.webp: grey | red).
  const MZ = 0.1, MY = 5.25, mirC = document.createElement('canvas'); mirC.width = 400; mirC.height = 500;
  const mirTex = canvasTex(mirC);
  const mirror = cutout(mirTex, 1.3, 1.625); (mirror.material as THREE.MeshStandardMaterial).color.set(0xb0b0b0); mirror.rotation.y = Math.PI / 2; mirror.position.set(WL + 0.07, MY, MZ); scene.add(mirror);
  let mirImg: HTMLImageElement | null = null;
  void image('game/kessler/mirror.webp').then((im) => { mirImg = im; mirDrawn = ''; });
  let mirDrawn = 'none', mirOff = 0, mirSaid = 0;
  const gTier = (): number => Math.max(0, Math.min(3, Number(document.documentElement.dataset.gtier) || 0));
  function drawMirror(tier: number, off: number, sneak: boolean): void {
    const g = mirC.getContext('2d')!, W = mirC.width, H = mirC.height, I = 44;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#d6cbb0'; g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 26); g.fill();            // the pale scissor edge
    const wood = g.createLinearGradient(0, 0, W, H); wood.addColorStop(0, '#4a4036'); wood.addColorStop(1, '#2a241e');
    g.fillStyle = wood; g.beginPath(); g.roundRect(10, 10, W - 20, H - 20, 20); g.fill();
    g.save(); g.beginPath(); g.roundRect(I, I, W - 2 * I, H - 2 * I, 8); g.clip();
    const glass = g.createLinearGradient(0, I, 0, H - I); glass.addColorStop(0, '#2f3634'); glass.addColorStop(1, '#141817');
    g.fillStyle = glass; g.fillRect(0, 0, W, H);
    if (mirImg) {
      const red = tier >= 2 || sneak, sw = mirImg.width / 2, sh = mirImg.height;
      const dw = (W - 2 * I) * (sneak ? 1.18 : 0.98), dh = dw * sh / sw, dx = W / 2 - dw / 2 + off, dy = H - I - dh + (sneak ? 30 : 6);
      g.globalAlpha = tier === 0 ? 0.72 : tier === 1 ? 0.82 : 0.95;
      if (sneak) { g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(mirImg, sw, 0, sw, sh, W - dx - dw, dy, dw, dh); g.restore(); }
      else g.drawImage(mirImg, red ? sw : 0, 0, sw, sh, dx, dy, dw, dh);
      g.globalAlpha = 1;
      if (tier === 1) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(150,24,20,.2)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    }
    const sheen = g.createLinearGradient(I, I, W - I, H - I);                                          // the glass catching the lamp
    sheen.addColorStop(0, 'rgba(255,255,255,.10)'); sheen.addColorStop(0.35, 'rgba(255,255,255,0)'); sheen.addColorStop(0.6, 'rgba(255,255,255,.05)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sheen; g.fillRect(0, 0, W, H);
    // the crack: a hairline from the top corner at middle Guilt, more of it after
    const CRACKS: [number, number][][] = [
      [[356, 44], [318, 120], [300, 150], [262, 232], [251, 300]],
      [[300, 150], [232, 176], [178, 170]], [[262, 232], [330, 286], [356, 330]],
      [[251, 300], [196, 352], [150, 456]], [[251, 300], [300, 380], [292, 456]], [[178, 170], [110, 128], [44, 140]],
    ];
    const n = tier === 1 ? 1 : tier === 2 ? 3 : tier === 3 ? CRACKS.length : 0;
    g.strokeStyle = 'rgba(214,222,218,.7)'; g.lineWidth = 1.6; g.lineJoin = 'round';
    for (const c of CRACKS.slice(0, n)) { g.beginPath(); c.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    g.restore();
    mirTex.needsUpdate = true;
  }
  const camDir = new THREE.Vector3(), toMir = new THREE.Vector3();
  /** Every frame in the office: keep the glass in step with Guilt and with where you stand. True when it was redrawn. */
  function mirrorStep(): boolean {
    if (mode !== 'map' || (dressed || 'kessler') !== 'kessler') return false;
    const tier = gTier(), calm = lessMotion();
    // the reflection slides as you walk past (a cheap parallax); from high Guilt it trails behind you
    const want = Math.max(-44, Math.min(44, (camera.position.z - MZ) * 9));
    mirOff = calm ? want : mirOff + (want - mirOff) * (tier >= 2 ? 0.03 : 0.4);
    camera.getWorldDirection(camDir); toMir.copy(mirror.position).sub(camera.position).normalize();
    const ang = camDir.angleTo(toMir), sneak = tier === 3 && !calm && ang > 0.42 && ang < 0.95;
    const key = `${tier}|${Math.round(mirOff)}|${sneak}|${!!mirImg}`;
    if (key === mirDrawn) return false;
    mirDrawn = key; drawMirror(tier, Math.round(mirOff), sneak); return true;
  }
  /** What he sees, by Guilt tier: his own tired face, then the red and the crack, then the old self talking back. */
  const MIRROR_LINES: string[][] = [
    ['Just you. Older than you remember.', 'You should shave. You keep saying that.', 'Same face. You\u2019re tired of it.'],
    ['The red light again. You look like somebody you used to arrest.', 'There\u2019s a crack in it. There wasn\u2019t last week.', 'You look away first. You always do now.'],
    ['\u201CLook at you. Doing it the long way.\u201D', '\u201CKeep the coat on, Walt. It hides the hands.\u201D', '\u201CI\u2019m not the one who\u2019s late. You are.\u201D'],
    ['\u201CTurn around and finish it. I\u2019ll hold your hat.\u201D', '\u201CSame face. I just stopped pretending.\u201D', '\u201CAbrams looked at me like that too. Once.\u201D'],
  ];
  looks.push({ obj: mirror, name: 'The shaving mirror', get line(): string { const l = MIRROR_LINES[gTier()]!; return l[mirSaid++ % l.length]!; },
    play: () => {
      anim(700, (k) => { mirror.rotation.z = Math.sin(k * Math.PI * 3) * 0.03 * (1 - k); });
      // from high Guilt he may reach out of the glass: once a night, a card in tonight's deck swapped (app.ts n-mirror)
      if (gTier() >= 2) { const b = document.createElement('button'); b.dataset.act = 'n-mirror'; b.style.display = 'none'; stage.appendChild(b); b.click(); b.remove(); }
    } });
  // (the city map that hung on the right wall was taken down, playtest round 3: the map is the table)
  // the enlarger's bench in the back left corner, built from the room's own planks
  const bench = plankMat(1, 0.5, 0x3a322a);
  const enl = new THREE.Group(); scene.add(enl);
  const eb = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number): void => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; enl.add(m); };
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.45, metalness: 0.7 });
  eb(4, 0.25, 2.6, bench, WL + 3.6, 0.3, WB + 1.6);
  for (const [dx, dz] of [[-1.8, -1.1], [1.8, -1.1], [-1.8, 1.1], [1.8, 1.1]] as const) eb(0.25, 3.3, 0.25, bench, WL + 3.6 + dx, FLOOR + 1.65 + 0.05, WB + 1.6 + dz);
  eb(1.8, 0.12, 1.6, metal, WL + 3.6, 0.48, WB + 1.7);                         // baseboard
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 10), metal); col.position.set(WL + 3.6, 2.3, WB + 0.85); enl.add(col);
  eb(0.9, 0.9, 1.0, metal, WL + 3.6, 3.0, WB + 1.4);                          // the head
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.5, 14), metal); lens.position.set(WL + 3.6, 2.35, WB + 1.5); enl.add(lens);
  const easel = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshStandardMaterial({ map: tex('game/map/print-blank.webp'), roughness: 0.8 }));
  easel.rotation.x = -Math.PI / 2; easel.position.set(WL + 3.6, 0.55, WB + 1.9); enl.add(easel);
  looks.push({ obj: enl, name: 'The enlarger', line: 'Cold. You haven\'t printed anything honest on it in a week.', play: () => anim(2200, (k) => { enlLight.intensity = (k < 0.08 || (k > 0.14 && k < 0.9) ? 1 : 0) * 30; }) });
  const enlLight = new THREE.SpotLight(0xfff0d0, 0, 6, 0.5, 0.5, 1); enlLight.position.set(WL + 3.6, 2.3, WB + 1.5); enlLight.target.position.set(WL + 3.6, 0, WB + 1.9); scene.add(enlLight, enlLight.target);
  // Furniture is paper too: the old solid pieces stay as unseen stand-ins (so they still block the way and take a click),
  // and a flat cutout of a real photo stands where each one was.
  const flatten = (g: THREE.Group, src: string, w: number, h: number, x: number, y: number, z: number, ry: number): THREE.Mesh => {
    g.traverse((o) => { if (o !== g) o.visible = false; });
    const c = cutout(tex(src), w, h); c.position.set(x, y, z); c.rotation.y = ry; (c.material as THREE.MeshStandardMaterial).color.set(0xb8b8b8); g.add(c); return c;
  };
  /** A piece of furniture with depth: the photo cutout stays its front, and a box behind it is papered with other
   *  photos (a side photo on both sides, a top photo on top), a collage rather than a true model (person, Dec 11). */
  const photoBox = (w: number, h: number, d: number, side: string, top: string, x: number, y: number, z: number): THREE.Mesh => {
    const sideM = new THREE.MeshStandardMaterial({ map: tex(side), roughness: 0.75, color: 0x9a968e });
    const topM = new THREE.MeshStandardMaterial({ map: tex(top), roughness: 0.6, color: 0xa8a49c });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c1a17, roughness: 1 });
    const none = new THREE.MeshBasicMaterial({ visible: false });
    // +x, -x, +y, -y, +z (front: the cutout covers it), -z
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sideM, sideM, topM, dark, none, dark]);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    // a pale scissor edge down the front corners and along the top, like the cutouts' rim
    const rimM = new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 1 });
    for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.05), rimM); r.position.set(sx * w / 2, 0, d / 2); m.add(r); }
    for (const sz of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.05), rimM); r.position.set(0, h / 2, sz * d / 2); m.add(r); }
    return m;
  };
  /** Give a standing cutout a papered box behind it, d deep, as tall as hk of the photo (its top at the photo's top edge). */
  const WOOD: [string, string] = ['game/props/box/wood-side.webp', 'game/props/box/wood-top.webp'];
  const METAL: [string, string] = ['game/props/box/metal-side.webp', 'game/props/box/metal-top.webp'];
  const deepen = (cut: THREE.Mesh, d: number, [side, top]: [string, string], hk = 0.94, wk = 0.92): THREE.Mesh => {
    const p = (cut.geometry as THREE.PlaneGeometry).parameters, w = p.width * wk, h = p.height * hk;
    const fx = Math.sin(cut.rotation.y), fz = Math.cos(cut.rotation.y), back = d / 2 + 0.03;
    const m = photoBox(w, h, d, side, top, cut.position.x - fx * back, cut.position.y - p.height / 2 + h / 2, cut.position.z - fz * back);
    m.rotation.y = cut.rotation.y; cut.parent!.add(m); return m;
  };
  const sway = (c: THREE.Object3D, amt = 0.04) => (k: number): void => { c.rotation.z = Math.sin(k * Math.PI * 4) * amt * (1 - k); };
  /** A flat paper shape: dark card with a pale scissor edge, drawn once on a canvas (for things with no photo). */
  const shape = (wPx: number, hPx: number, draw: (g: CanvasRenderingContext2D) => void): THREE.Texture => {
    const c = document.createElement('canvas'); c.width = wPx; c.height = hPx;
    const g = c.getContext('2d')!;
    g.lineJoin = 'round'; g.strokeStyle = '#d6cbb0'; g.fillStyle = '#d6cbb0'; g.lineWidth = 14; draw(g);          // the pale rim first
    g.strokeStyle = 'rgba(0,0,0,0)'; g.lineWidth = 0;
    const grad = g.createLinearGradient(0, 0, wPx, hPx); grad.addColorStop(0, '#4a4238'); grad.addColorStop(1, '#2c2620');
    g.fillStyle = grad; draw(g);
    g.globalAlpha = 0.07; g.fillStyle = '#fff'; for (let i = 0; i < 900; i++) g.fillRect((i * 97) % wPx, (i * 57) % hPx, 2, 2); g.globalAlpha = 1;   // paper grain
    const m = document.createElement('canvas'); m.width = wPx; m.height = hPx;                       // the outline as one mask, then cut the card to it
    const mg = m.getContext('2d')!; mg.lineJoin = 'round'; mg.fillStyle = '#000'; mg.strokeStyle = '#000'; mg.lineWidth = 14; draw(mg);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-over';
    return canvasTex(c);
  };
  const hideSolids = (g: THREE.Object3D): void => g.traverse((o) => { const geo = (o as THREE.Mesh).geometry; if (geo && (geo.type === 'BoxGeometry' || (geo.type === 'CylinderGeometry' && (geo as THREE.CylinderGeometry).parameters.radiusTop > 0.05))) o.visible = false; });
  // The enlarger and the sink are photo cutouts too (person picked Wikimedia photos, Dec 11; sources in
  // art/game/kit/SOURCES.md): an old wooden enlarger on its own cabinet, and the sink counter papered in the wood
  // photos with three developing trays leaning at its front edge.
  { hideSolids(enl);
    const c = cutout(tex('game/props/enlarger.webp'), 2.55, 7.7); c.position.set(WL + 3.6, FLOOR + 3.85, WB + 2.4); (c.material as THREE.MeshStandardMaterial).color.set(0xb8b8b8); enl.add(c);
    enl.traverse((o) => { if (o !== c && (o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === 'PlaneGeometry') o.visible = false; });   // the old easel sheet
  }
  { hideSolids(sink);
    const side = new THREE.MeshStandardMaterial({ map: tex('game/props/box/wood-side.webp', [3, 1]), roughness: 0.8, color: 0x9a968e });
    const top = new THREE.MeshStandardMaterial({ map: tex('game/props/box/wood-top.webp', [1, 3]), roughness: 0.7, color: 0x8e8a82 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c1a17, roughness: 1 });
    const H = 0.3 - FLOOR, body = new THREE.Mesh(new THREE.BoxGeometry(2.4, H, 9), [side, dark, top, dark, side, side]);
    body.position.set(SX, FLOOR + H / 2, 0); body.castShadow = body.receiveShadow = true; sink.add(body);
    const rimM = new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 1 });
    for (const sz of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, 0.05), rimM); r.position.set(SX + 1.2, FLOOR + H / 2, sz * 4.5); sink.add(r); }
    { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 9), rimM); r.position.set(SX + 1.2, 0.3, 0); sink.add(r); }
    [-2.6, 0, 2.6].forEach((z, i) => {
      const t = cutout(tex('game/props/tray.webp'), 2.1, 1.15); t.rotation.set(0, Math.PI / 2, [0.02, -0.03, 0.015][i]!); t.rotateX(-0.55);
      t.position.set(SX + 0.75, 0.3 + 0.48, z); (t.material as THREE.MeshStandardMaterial).color.set(0xb0b0b0); sink.add(t);
    });
  }
  // a chair pushed back from the table, and a filing cabinet in the back right corner
  const chair = new THREE.Group(); scene.add(chair);
  const wood = plankMat(0.5, 0.5, 0x3c3026);
  const cb2 = (w: number, h: number, d: number, x: number, y: number, z: number): void => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; chair.add(m); };
  cb2(1.6, 0.18, 1.6, 0, -1.0, 0); cb2(1.6, 2.2, 0.16, 0, 0.1, 0.72);
  for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]] as const) cb2(0.16, 2.1, 0.16, dx, FLOOR + 1.05, dz);
  const chairCut = flatten(chair, 'game/props/chair.webp', 1.86, 3.9, 0, FLOOR + 1.95, 0, Math.PI);
  chair.position.set(-6.5, 0, 9.6); chair.rotation.y = 0.5;
  const chairAt = { x: -6.5, z: 9.6, r: 0.5 };   // moved per hero (dressStep)
  looks.push({ obj: chair, name: 'Your chair', line: 'You haven\'t sat in it since this started.', play: () => anim(700, (k) => { chair.position.z = chairAt.z + there(k) * 0.5; chair.rotation.y = chairAt.r + there(k) * 0.12; }) });
  const cab = new THREE.Group(); scene.add(cab);
  const steel = new THREE.MeshStandardMaterial({ color: 0x3e3a33, roughness: 0.6, metalness: 0.4 });
  const cbody = new THREE.Mesh(new THREE.BoxGeometry(2, 6, 2.2), steel); cbody.position.set(WR - 1.3, FLOOR + 3, WB + 1.4); cbody.castShadow = cbody.receiveShadow = true; cab.add(cbody);
  const drawers: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const dg = new THREE.Group(); cab.add(dg); drawers.push(dg);
    const d = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.6, 0.06), steel); d.position.set(WR - 1.3, FLOOR + 1.2 + i * 1.9, WB + 2.53); dg.add(d);
    const tag = cutout(paper([['NEGATIVES', 'BILLS', 'PEOPLE'][i]!], 0.8, 0.3, { size: 0.16 }), 0.8, 0.3); tag.position.set(WR - 1.3, FLOOR + 1.6 + i * 1.9, WB + 2.57); dg.add(tag);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.4), steel); tray.position.set(WR - 1.3, FLOOR + 1.1 + i * 1.9, WB + 1.8); dg.add(tray);
  }
  const cabCut = flatten(cab, 'game/props/filing.webp', 3.3, 6.0, WR - 1.4, FLOOR + 3.0, WB + 2.6, 0);
  deepen(cabCut, 2.1, METAL, 0.95, 0.82);
  looks.push({ obj: cab, name: 'The filing cabinet', line: 'Negatives, bills, people. The middle drawer is the thinnest.', play: () => anim(1500, (k) => { sway(cabCut, 0.03)(k); }) });
  // the tongs on the sink counter, a spike of receipts on the shelf, the bulb's chain
  const spike = cutout(tex('game/kit/spike.webp'), 0.13, 1.5); spike.rotation.y = Math.PI; spike.position.set(2.9, 1.68 + 0.75, WF - 0.55); scene.add(spike);
  looks.push({ obj: spike, name: 'A spike of receipts', line: 'Every one of them is somebody you were paid to watch.' });
  const winLook: (typeof looks)[number] = { obj: win, name: 'The window', line: 'Rain on the glass. A car has been parked under that lamp since ten.', play: () => anim(2600, (k) => { (win.material as THREE.MeshStandardMaterial).emissiveIntensity = 1 + there(k) * 9; carLight.intensity = there(k) * 55; carLight.position.x = -8 + k * 8; }) };
  looks.push(winLook);
  // the black cat on the windowsill (Kessler's office only, Dec 17): it says tonight's tip again
  let sillSaid = 0; // it goes round its lines (Dec 18)
  const sillCat = catCutout(1.0, 1.11); sillCat.rotation.y = Math.PI; sillCat.position.set(-5.3, 1.5 + 0.56, WF - 0.3); scene.add(sillCat);
  looks.push({ obj: sillCat, name: 'The black cat on the windowsill', get line(): string {
    const tip = document.querySelector<HTMLElement>('.screen.night')?.dataset.cattip, i = sillSaid++;
    if (!tip) return CAT_SILL_NO_TIP[i % CAT_SILL_NO_TIP.length]!;
    return i % (CAT_SILL.length + 1) === 0 ? `“${tip}”` : `“${CAT_SILL[(i % (CAT_SILL.length + 1)) - 1]}”`;
  }, play: () => anim(900, (k) => { sillCat.rotation.z = Math.sin(k * Math.PI * 2) * 0.05; }) });
  // Dec 18: now and then it drops off the sill and walks about the map table (Kessler's office only): in at the window
  // end, sits on two or three of tonight's prints a few seconds each, then back out and onto the sill. Like the paper
  // stray it slides, bobs and flips. It isn't something you can aim at, so it never blocks picking a stop.
  const tableCat = new THREE.Group(), tcBody = catCutout(0.5, 0.56);
  tcBody.position.y = 0.28; tableCat.add(tcBody); tableCat.visible = false; scene.add(tableCat);
  const tc = { out: false, until: 0, path: [] as { x: number; z: number }[], i: 0, walking: false, t0: 0, dur: 0 };
  function tableCatStep(now: number): boolean {
    const on = mode === 'map' && (dressed || 'kessler') === 'kessler' && catSpots.length > 1 && !lessMotion();
    if (!on || !tc.out) {
      const shown = tableCat.visible || !sillCat.visible;
      if (!on) { tc.out = false; tc.until = 0; }
      tableCat.visible = false; sillCat.visible = true;
      if (!on) return shown;
      if (!tc.until) tc.until = now + 9000 + Math.random() * 9000;   // a while on the sill first
      if (now < tc.until) return shown;
      // off it goes: the window end of the table, two or three prints, and back
      const xs = catSpots.map((p) => p.x), zs = catSpots.map((p) => p.z);
      const edge = { x: Math.min(...xs) - 1.4, z: zs.reduce((a, b) => a + b, 0) / zs.length };
      const pick = [...catSpots].sort(() => Math.random() - 0.5).slice(0, 2 + (Math.random() < 0.5 ? 1 : 0));
      Object.assign(tc, { out: true, path: [edge, ...pick, edge], i: 0, walking: true, t0: now, dur: 0 });
      tableCat.position.set(edge.x, 0.05, edge.z); tableCat.rotation.set(-Math.PI / 2 + 0.95, 0, 0, 'YXZ');
      sillCat.visible = false; tableCat.visible = true;
    }
    const a = tc.path[tc.i]!, b = tc.path[tc.i + 1];
    if (!b) { tc.out = false; tc.until = now + 14000 + Math.random() * 12000; tableCat.visible = false; sillCat.visible = true; return true; }
    if (!tc.dur) tc.dur = tc.walking ? Math.max(900, Math.hypot(b.x - a.x, b.z - a.z) / 1.3 * 1000) : 3500 + Math.random() * 3500;
    const k = Math.min(1, (now - tc.t0) / tc.dur);
    if (tc.walking) {
      const e = k * k * (3 - 2 * k), t = now / 1000;
      tableCat.position.set(a.x + (b.x - a.x) * e, 0.05 + Math.abs(Math.sin(t * 9)) * 0.04, a.z + (b.z - a.z) * e);
      tcBody.rotation.z = Math.sin(t * 9) * 0.07;
      tcBody.scale.x = b.x < a.x ? 1 : -1;                                 // the photo faces left; flip it to walk right
    } else tcBody.rotation.z = 0;
    if (k >= 1) {
      if (tc.walking) { tc.walking = tc.i + 2 >= tc.path.length; if (tc.walking) tc.i++; } // sits on each print, not on the way out
      else { tc.walking = true; tc.i++; }
      tc.t0 = now; tc.dur = 0;
      if (!tc.walking) tableCat.position.y = 0.05;
      return true;
    }
    return tc.walking;
  }
  // the night's weather shows in the window: slivers of rain, a pale sheet of fog, or nothing
  const WIN_LINE: Record<string, string> = { clear: 'A dry night. A car has been parked under that lamp since ten.', rain: 'Rain on the glass. A car has been parked under that lamp since ten.', fog: 'Fog off the bay. The lamp is a smudge, and the car under it is a guess.' };
  const rain = new THREE.Group(); rain.position.set(-4, 3.2, WF - 0.075); rain.visible = false; scene.add(rain);
  { const mat = new THREE.MeshBasicMaterial({ color: 0xd8d0b8, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 30; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.34 + (i % 4) * 0.08), mat); d.rotation.set(0, Math.PI, 0.16); d.userData.x = -2 + ((i * 0.61803) % 1) * 4; d.userData.off = (i * 0.377) % 1; d.userData.sp = 0.9 + (i % 5) * 0.12; rain.add(d); } }
  const fogMat = new THREE.MeshBasicMaterial({ map: tex('game/back/studio-wall.webp'), color: 0xd6cfbe, transparent: true, opacity: 0.5 });
  const fog = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), fogMat); fog.rotation.y = Math.PI; fog.position.set(-4, 3.2, WF - 0.075); fog.visible = false; scene.add(fog);
  let weatherWas = '';
  let ringAt = 0, ringSaid = false;
  const fwd = new THREE.Vector3();
  const weatherStep = (now: number): boolean => {
    const w = mode === 'map' ? stage.querySelector<HTMLElement>('.night')?.dataset.weather ?? '' : weatherWas;
    if (w !== weatherWas) { weatherWas = w; rain.visible = w === 'rain'; fog.visible = w === 'fog'; winLook.line = WIN_LINE[w] ?? WIN_LINE.clear!; dirty = true; }
    if (mode !== 'map' || (w !== 'rain' && w !== 'fog')) return false;
    camera.getWorldDirection(fwd); if (fwd.z < 0.25) return false;   // only keep drawing while the window is in front of you
    const t = now / 1000;
    if (w === 'rain') for (const d of rain.children) { const k = (t * (d.userData.sp as number) * 0.9 + (d.userData.off as number)) % 1; d.position.set((d.userData.x as number) - k * 0.5, 1.5 - k * 3.0, 0); }
    else { fogMat.opacity = 0.42 + Math.sin(t * 0.5) * 0.14; fog.position.x = -4 + Math.sin(t * 0.23) * 0.12; }
    return true;
  };
  const carLight = new THREE.PointLight(0xfff4d8, 0, 14, 1.2); carLight.position.set(-4, 3.2, WF - 1); scene.add(carLight);

  // ---- three small hidden things that change with the loops (gimmicks B, D and I, picked Dec 10). Nothing names them;
  // the night map carries what they show as data attributes (data/office-signs.ts).
  // B. Blinds over the window: paper slats, half open. Now and then a shape passes behind them: whoever is out there tonight.
  const blinds = new THREE.Group(); blinds.position.set(-4, 3.2, WF - 0.17); scene.add(blinds);
  { const slatT = shape(420, 26, (g) => { g.beginPath(); g.rect(8, 7, 404, 12); g.fill(); g.stroke(); });
    for (let i = 0; i < 10; i++) { const sl = cutout(slatT, 4.4, 0.27); sl.rotation.set(0.5, Math.PI, 0); sl.position.set(0, 1.45 - i * 0.32, 0); sl.castShadow = false; blinds.add(sl); } }
  const shadowC = document.createElement('canvas'); shadowC.width = 420; shadowC.height = 320;
  const shadowT = canvasTex(shadowC);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshBasicMaterial({ map: shadowT, transparent: true, depthWrite: false }));
  shadow.rotation.y = Math.PI; shadow.position.set(-4, 3.2, WF - 0.24); shadow.visible = false; scene.add(shadow);
  /** One figure's shadow, x = the middle of him in canvas px. Shaw: a wide hat and wide shoulders. The crew: flat caps. */
  const figure = (g: CanvasRenderingContext2D, x: number, kind: string, s2 = 1): void => {
    g.save(); g.translate(x, 320); g.scale(s2, s2);
    g.beginPath();
    if (kind === 'shaw') {
      g.ellipse(0, -232, 58, 11, 0, 0, Math.PI * 2);                     // brim
      g.rect(-30, -270, 60, 40);                                       // crown
      g.rect(-24, -225, 48, 50);                                       // head
      g.moveTo(-90, 0); g.lineTo(-80, -150); g.quadraticCurveTo(-60, -180, -22, -182); g.lineTo(22, -182); g.quadraticCurveTo(60, -180, 80, -150); g.lineTo(90, 0); // the coat
    } else {
      g.ellipse(6, -196, 34, 13, 0, Math.PI, Math.PI * 2); g.rect(-30, -197, 62, 8);   // flat cap
      g.rect(-20, -190, 40, 42);
      g.moveTo(-64, 0); g.lineTo(-58, -120); g.quadraticCurveTo(-44, -146, -16, -148); g.lineTo(16, -148); g.quadraticCurveTo(44, -146, 58, -120); g.lineTo(64, 0);
    }
    g.fill(); g.restore();
  };
  let passAt = 0, passKind = '', passDur = 0;
  if (import.meta.env.DEV) (window as unknown as { __roomPass: () => void }).__roomPass = (): void => { passAt = performance.now() - 2000; };   // for the test scripts
  const blindsStep = (now: number): boolean => {
    const hunt = mode === 'map' ? stage.querySelector<HTMLElement>('.night')?.dataset.hunt ?? '' : '';
    if (!hunt || lessMotion()) { if (shadow.visible) { shadow.visible = false; dirty = true; } passAt = 0; return false; }
    if (!passAt) { passAt = now + 9000 + Math.random() * 9000; return false; }     // the first one comes soon after you're in
    const t = now - passAt;
    if (t < 0) return false;
    if (!passKind) { passKind = hunt; passDur = hunt === 'shaw' ? 7000 : 4200; }
    if (t > passDur) { shadow.visible = false; passKind = ''; passAt = now + 26000 + Math.random() * 30000; dirty = true; return true; }
    // Shaw walks to the middle, stands there a while as if he can see in, then goes on. The crew just go by.
    let k = t / passDur;
    if (passKind === 'shaw') k = t < 2600 ? t / 2600 * 0.5 : t < 4400 ? 0.5 : 0.5 + (t - 4400) / 2600 * 0.5;
    const g = shadowC.getContext('2d')!;
    g.clearRect(0, 0, 420, 320); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(6,5,4,0.66)';
    const x = -120 + k * 660;
    figure(g, x, passKind);
    if (passKind === 'crew') figure(g, x - 150, 'crew', 0.92);
    g.filter = 'none';
    shadowT.needsUpdate = true; shadow.visible = true;
    return true;
  };

  // D. A photograph in a stand-up frame, back left on the table: the hill-street print. It comes apart a little each loop.
  const photoC = document.createElement('canvas'); photoC.width = 368; photoC.height = 272;
  const photoT = canvasTex(photoC);
  const photoG = new THREE.Group(); photoG.position.set(-7.3, 0, -4.4); photoG.rotation.y = 0.45; scene.add(photoG);
  { const back = cutout(shape(300, 240, (g) => { g.beginPath(); g.rect(10, 10, 280, 220); g.fill(); g.stroke(); }), 1.75, 1.4); back.position.set(0, 0.72, -0.01); back.rotation.x = -0.14; photoG.add(back);
    const leg = cutout(shape(60, 200, (g) => { g.beginPath(); g.rect(14, 8, 32, 184); g.fill(); g.stroke(); }), 0.22, 0.8); leg.position.set(0, 0.36, -0.28); leg.rotation.x = 0.5; photoG.add(leg); }
  const print = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.07), new THREE.MeshStandardMaterial({ map: photoT, roughness: 0.6 }));
  print.position.set(0, 0.74, 0.01); print.rotation.x = -0.14; photoG.add(print);
  const photoLook: (typeof looks)[number] = { obj: photoG, name: 'A photograph in a frame', line: '', play: () => anim(700, (k) => { photoG.rotation.y = 0.45 + there(k) * 0.1; }) };
  looks.push(photoLook);
  let photoWas = '';
  // the pasted man's outline in the print (368 x 272 px)
  const pasted = (g: CanvasRenderingContext2D): void => { g.beginPath(); g.moveTo(128, 116); g.lineTo(170, 116); g.lineTo(166, 126); g.lineTo(178, 132); g.lineTo(180, 210); g.lineTo(160, 212); g.lineTo(160, 246); g.lineTo(136, 246); g.lineTo(136, 212); g.lineTo(122, 210); g.lineTo(126, 132); g.lineTo(136, 126); g.closePath(); };
  const photoStep = (): void => {
    const st = stage.querySelector<HTMLElement>('.night')?.dataset.photo ?? '';
    if (!st || st === photoWas) return;
    photoWas = st; photoLook.line = PHOTO_LINE[st as PhotoState] ?? '';
    void image('game/cards/photo-two-men.webp').then((im) => {
      const g = photoC.getContext('2d')!;
      g.clearRect(0, 0, 368, 272); g.drawImage(im, 0, 0, 368, 272);
      if (st === 'lifting') {           // the paste is giving: the cut-out man sits a little off his own outline
        g.save(); pasted(g); g.clip(); g.drawImage(im, 0, 0, 368, 272); g.restore();
        g.save(); g.translate(5, -2); g.rotate(0.02); pasted(g); g.clip(); g.drawImage(im, -5, 2, 368, 272); g.restore();
        g.strokeStyle = 'rgba(214,203,176,0.55)'; g.lineWidth = 2; g.save(); g.translate(5, -2); g.rotate(0.02); pasted(g); g.stroke(); g.restore();
      } else if (st === 'gone' || st === 'dark' || st === 'honest') {   // he's gone: the street behind him shows through
        g.save(); g.translate(151, 180); g.scale(1.14, 1.08); g.translate(-151, -180); pasted(g); g.restore(); g.save(); g.clip(); g.drawImage(im, 0, 0, 368, 272, 96, 0, 368, 272); g.restore();
        if (st !== 'honest') { g.strokeStyle = 'rgba(214,203,176,0.28)'; g.lineWidth = 2; pasted(g); g.stroke(); }   // a ghost of the paste's edge
        if (st === 'dark') { const gr = g.createRadialGradient(292, 60, 4, 292, 60, 120); gr.addColorStop(0, 'rgba(10,9,8,0.9)'); gr.addColorStop(1, 'rgba(10,9,8,0)'); g.fillStyle = gr; g.fillRect(170, 0, 198, 200); }
      }
      photoT.needsUpdate = true; dirty = true;
    });
  };

  // I. A radio on top of the filing cabinet: the ten o'clock news. Same news every loop, a few words not.
  const radio = new THREE.Group(); radio.position.set(WR - 1.4, FLOOR + 6.0, WB + 1.6); scene.add(radio);
  { const t = shape(300, 220, (g) => {
      g.beginPath(); g.moveTo(14, 206); g.lineTo(14, 90); g.quadraticCurveTo(20, 14, 150, 12); g.quadraticCurveTo(280, 14, 286, 90); g.lineTo(286, 206); g.closePath(); g.fill(); g.stroke();
    });
    const body = cutout(t, 1.5, 1.1); body.position.set(0, 0.55, 0); radio.add(body);
    const grille = cutout(shape(200, 120, (g) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.rect(12, 10 + i * 18, 176, 8); g.fill(); g.stroke(); } }), 0.9, 0.54); grille.position.set(0, 0.62, 0.02); radio.add(grille);
    const dial = cutout(paper(['550  700  900  1200  1600'], 1.1, 0.16, { size: 0.08 }), 1.1, 0.16); dial.position.set(0, 0.2, 0.03); radio.add(dial); }
  const radioLook: (typeof looks)[number] = { obj: radio, name: 'The radio', line: '', play: () => anim(900, (k) => { radio.rotation.z = Math.sin(k * Math.PI * 8) * 0.012 * (1 - k); }) };
  looks.push(radioLook);
  const radioStep = (): void => { const r = stage.querySelector<HTMLElement>('.night')?.dataset.radio; if (r) radioLook.line = r; };

  // the case board isn't bare: the faces you've been chasing, tied with red string
  const faces: [string, number, number, number][] = [['game/cards/photo-turned-away.webp', -3.6, 5.2, 0.05], ['game/cards/photo-runner.webp', 3.3, 5.0, -0.04], ['game/cards/photo-old-photo.webp', -3.9, 2.2, -0.03], ['game/cards/photo-rain-wall.webp', 3.7, 2.4, 0.04]];
  const faceMeshes = faces.map(([src, x, y, t]) => pinned(src, 1.9, 1.34, x, y, CB.z + 0.1, 0, t));
  // Red yarn, not taut rods: every string hangs a little between two red push pins stuck in the cork beside the
  // photos (not on the clips). Picked Dec 11 (C, "worked over"): an uneven chain, a string wound round one pin, a
  // cut end hanging, two notes on the yarn.
  const yarnMat = new THREE.MeshStandardMaterial({ color: 0x8a1810, roughness: 0.95 });
  const ZS = CB.z + 0.16;
  const at = (x: number, y: number): THREE.Vector3 => new THREE.Vector3(x, y, ZS);
  const yarn = (pts: THREE.Vector3[], sag: number): void => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!, b = pts[i + 1]!, mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y -= sag * Math.min(1, a.distanceTo(b) / 5); mid.z += 0.03;
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 28, 0.017, 5), yarnMat));
    }
  };
  let tackTex: THREE.Texture | null = null;
  const tack = (p: THREE.Vector3): void => {
    tackTex ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(36, 38, 22, 0, Math.PI * 2); g.fill();
      const gr = g.createRadialGradient(26, 24, 3, 32, 32, 24); gr.addColorStop(0, '#e0705e'); gr.addColorStop(0.5, '#a3241a'); gr.addColorStop(1, '#4e0d08');
      g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 22, 0, Math.PI * 2); g.fill(); return canvasTex(c); })();
    const m = cutout(tackTex, 0.2, 0.2); m.position.set(p.x, p.y, ZS + 0.02); scene.add(m);
  };
  // where a photo takes a pin: its corners and side midpoints, just inside the edge (photos are 1.9 x 1.34)
  const pinOn = (i: number, cx: -1 | 0 | 1, cy: -1 | 0 | 1): THREE.Vector3 => { const [, x, y] = faces[i]!; return at(x + cx * 0.82, y + cy * 0.55); };
  {
    const a0 = pinOn(0, 1, 0), a1 = pinOn(1, -1, 1), a2 = pinOn(2, 1, -1), a3 = pinOn(3, -1, 0), mid = at(0.6, 3.9), low = at(-0.9, 2.0);
    [a0, a1, a2, a3, mid, low].forEach(tack);
    yarn([a0, mid, a1], 0.25);          // two photos through one pin: the string wraps it
    yarn([a2, mid], 0.12);              // taut, pulled hard
    yarn([a2, low, a3], 0.5);           // slack, along the bottom
    yarn([a1, a3], 0.08);               // short and tight, down the right
    yarn([low, at(-1.05, 0.9)], 0.0);   // the cut end, hanging
  }
  // Playtest round 3 (Dec 14): every hero's board is their own: its own photos (one picture of 16 cells, art/game/props/
  // boards.webp, cut from the heroes' card photos), its own two notes on the yarn, its own board shade and frame.
  const boardNotes: Record<string, [string, string]> = { kessler: ['WHO PAID?', '10:40?'], ray: ['SHAW 3:15?', 'WHO SIGNED?'], nora: ['DEWEY OWED?', 'THE DEACON'], john: ['WHO AM I?', 'THE BAR, 11?'], pruitt: ['1946', 'WHO LIED?'] };
  const noteSets: Record<string, THREE.Group> = {};
  for (const [h, [a, b]] of Object.entries(boardNotes)) {
    const g = new THREE.Group(); g.visible = h === 'kessler'; scene.add(g); noteSets[h] = g;
    for (const [text, x, y, tilt] of [[a, -1.3, 4.6, -0.06], [b, 2.62, 3.75, 0.05]] as const) {
      const m = cutout(paper([text], 1.3, 0.6, { size: 0.17, bg: '#d9d0bc' }), 1.3, 0.6); m.position.set(x, y, ZS + 0.05); m.rotation.z = tilt; g.add(m);
    }
  }
  const BOARD_ROW: Record<string, number> = { ray: 0, nora: 1, john: 2, pruitt: 3 };
  const BOARD_SHADE: Record<string, number> = { kessler: 0xc4bcae, ray: 0x8c9096, nora: 0xb09a80, john: 0x8a857c, pruitt: 0xb4ac98 };
  const faceMaps0 = faceMeshes.map((m) => (m.material as THREE.MeshStandardMaterial).map);
  const boardCells: THREE.Texture[] = [];
  const dressBoard = (hero: string): void => {
    const row = BOARD_ROW[hero];
    faceMeshes.forEach((m, i) => {
      const mat = m.material as THREE.MeshStandardMaterial;
      if (row == null) { mat.map = faceMaps0[i]!; }
      else {
        const k = row * 4 + i;
        boardCells[k] ??= (() => { const t = tex('game/props/boards.webp', undefined, true); t.repeat.set(0.25, 0.25); t.offset.set(i * 0.25, 1 - (row + 1) * 0.25); return t; })();
        mat.map = boardCells[k]!;
      }
      mat.needsUpdate = true;
    });
    (cb.material as THREE.MeshStandardMaterial).color.set(BOARD_SHADE[hero] ?? BOARD_SHADE.kessler!);
    for (const [h, g] of Object.entries(noteSets)) g.visible = h === (hero in noteSets ? hero : 'kessler');
  };
  // the front wall: a calendar and the rent notice
  const cal = cutout(paper(['DECEMBER', '', '9  10  11  12', 'rent due the 12th'], 1.6, 2.0, { size: 0.12 }), 1.6, 2.0); cal.rotation.y = Math.PI; cal.position.set(1.2, 4.2, WF - 0.06); scene.add(cal);
  looks.push({ obj: cal, name: 'The calendar', line: 'Every night is the same night. The calendar hasn\'t noticed.' });
  looks.push({ obj: pinned('game/cards/photo-bulb.webp', 1.6, 1.1, 9.5, 4.3, WF - 0.06, Math.PI, 0.03), name: 'A test print: the bulb', line: 'You shot the safelight to test the film. It came out red anyway.' });

  // ---- Kessler's office riddles (screens/office.ts): four things in the spots kept free. Each opens its sheet; the
  // chain locks itself, so all four are always here.
  const openWhat = (what: string): void => {
    const b = document.createElement('button'); b.dataset.act = 'open'; b.dataset.what = what; b.style.display = 'none';
    stage.appendChild(b); b.click(); b.remove();
  };
  const openRiddle = (which: string) => (): void => openWhat(`riddle-${which}`);
  const riddles: { obj: THREE.Object3D; name: string; act: () => void }[] = [];
  // the crossword: yesterday's Courier, dropped on the floor beside the chair (the puzzles are spread round the room,
  // person's note Dec 11, so you walk between them)
  const paperFold = pinned('game/cards/paper-newsprint.webp', 1.3, 1.7, -8.9, FLOOR + 0.03, 11.0, 0, 0);
  paperFold.rotation.set(-Math.PI / 2, 0, 0.5);
  // the matchbooks he brings home from the stops: a fan of them at the dry end of the sink counter
  const books = new THREE.Group(); books.position.set(SX + 0.5, 0.1, 4.05); books.rotation.y = -Math.PI / 2; scene.add(books);
  for (const [dx, rz, hh] of [[-0.34, 0.22, 0.74], [0, -0.04, 0.82], [0.33, -0.24, 0.7]] as const) { const m = cutout(tex('game/kit/matches.webp'), hh * 0.46, hh); m.rotation.set(0, Math.PI, rz); m.position.set(dx, hh / 2, Math.abs(dx) * 0.2); books.add(m); }
  riddles.push({ obj: books, name: 'Matchbooks from around town', act: () => { anim(500, (k) => { books.position.y = 0.1 + there(k) * 0.18; }); openWhat('matchbooks'); } });
  // the telephone: the dial sheet (matchbook numbers), and later the blessing call
  const phone = cutout(tex('game/props/phone.webp'), 1.5, 1.0); phone.rotation.y = Math.PI; phone.position.set(3.95, 1.68 + 0.5, WF - 0.55); scene.add(phone);
  riddles.push({ obj: phone, name: 'The telephone', act: () => { anim(420, (k) => { phone.rotation.z = Math.sin(k * Math.PI * 6) * 0.05 * (1 - k); }); openWhat(document.documentElement.classList.contains('boon-wait') ? 'boon' : 'phone'); } });
  // the blessing (Dec 18): the voice's three tips also lie on the table in front of him as paper slips, one click takes one.
  // They mirror the hidden .boon-slips buttons app.ts draws while the telephone waits (ui.boonWait), so the pick
  // is in plain sight instead of only behind him on the ringing telephone.
  const slipBtns = (): HTMLButtonElement[] => [...stage.querySelectorAll<HTMLButtonElement>('.boon-slips button')];
  const slips: { m: THREE.Mesh; key: string; strip: string; line: string }[] = [];
  const slipTex = (strip: string, line: string): THREE.CanvasTexture => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 352;
    const t = canvasTex(c);
    const draw = (paper?: HTMLImageElement): void => {
      const g = c.getContext('2d')!;
      g.clearRect(0, 0, 640, 352);
      g.save(); g.beginPath(); g.moveTo(10, 14); g.lineTo(630, 6); g.lineTo(634, 340); g.lineTo(6, 346); g.closePath(); g.clip();
      if (paper) g.drawImage(paper, 0, 0, 640, 352); else { g.fillStyle = '#e4dcc6'; g.fillRect(0, 0, 640, 352); }
      g.fillStyle = 'rgba(228,220,198,.55)'; g.fillRect(0, 0, 640, 352); g.restore();
      g.fillStyle = '#b04a44'; g.beginPath(); g.arc(320, 30, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#111'; g.textAlign = 'center'; g.font = "bold 46px 'Top Secret', 'Courier New', monospace"; g.fillText(strip, 320, 112, 590);
      g.fillRect(60, 132, 520, 4);
      g.font = "bold 31px 'Courier Prime', 'Courier New', monospace";
      const words = line.split(' '); let row = '', y = 182;
      for (const w of words) { const tryRow = row ? `${row} ${w}` : w; if (g.measureText(tryRow).width > 560 && row) { g.fillText(row, 320, y); row = w; y += 38; } else row = tryRow; }
      if (row) g.fillText(row, 320, y);
      g.fillStyle = '#b04a44'; g.font = "bold 28px 'Top Secret', 'Courier New', monospace"; g.fillText('[TAKE THIS ONE]', 320, 326);
      t.needsUpdate = true;
    };
    draw();
    const im = new Image(); im.onload = () => { draw(im); dirty = true; }; im.src = 'game/cards/paper-newsprint.webp';
    void document.fonts?.ready.then(() => { draw(im.complete && im.naturalWidth ? im : undefined); dirty = true; });
    return t;
  };
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.29), new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.4, roughness: 0.95, side: THREE.DoubleSide }));
    m.rotation.set(-Math.PI / 2, 0, [0.05, -0.03, 0.06][i]!); m.position.set(BX + (i - 1) * 2.45, 0.08, 4.1); m.receiveShadow = true; m.visible = false; scene.add(m);
    // ^ nearer the middle of the view than before (z 4.5): with the old strong lean the cursor chased them off the screen edge, so they could not be clicked (playtest Dec 18). Keep them within ARM reach.
    const slip = { m, key: '', strip: '', line: '' };
    slips.push(slip);
    riddles.push({ obj: m, get name() { return slip.strip ? `Take this one: ${slip.strip}` : ''; }, act: () => {
      const b = slipBtns()[i]; if (!b) return;
      anim(380, (k) => { m.position.y = 0.07 + there(k) * 0.4; });
      sfx('draw', { rate: 0.85 }); b.click();
    } });
  }
  /** Show and fill the slips from the hidden buttons; true when anything changed. */
  const slipStep = (): boolean => {
    const bs = mode === 'map' ? slipBtns() : [];
    let changed = false;
    slips.forEach((s2, i) => {
      const b = bs[i], on = !!b, key = b ? `${b.dataset.b}|${b.dataset.strip}` : '';
      if (on !== s2.m.visible) { s2.m.visible = on; changed = true; }
      if (b && key !== s2.key) {
        s2.key = key; s2.strip = b.dataset.strip ?? ''; s2.line = b.dataset.line ?? '';
        const mat = s2.m.material as THREE.MeshStandardMaterial; mat.map?.dispose(); mat.map = slipTex(s2.strip, s2.line); mat.needsUpdate = true; changed = true;
      }
    });
    return changed;
  };
  // the keepsake shelf by the door: he takes one down before the night's first step
  const keepShelf = new THREE.Group(); keepShelf.position.set(WR - 0.12, 3.5, DZ + 6.6); keepShelf.rotation.y = -Math.PI / 2; scene.add(keepShelf);
  { const plank = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.16), plankMat(1, 0.05, 0x5a4c40)); plank.position.y = -0.08; keepShelf.add(plank);
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.03), new THREE.MeshStandardMaterial({ color: 0xcfc4a8, roughness: 1 })); edge.position.set(0, 0.005, 0.01); keepShelf.add(edge);
  }
  // what stands on that shelf is each hero's own (playtest round 3: not the same box and can in every room)
  const SHELF_STUFF: Record<string, [string, number, number][]> = {
    kessler: [['game/props/box.webp', 1.0, 0.72], ['game/props/can.webp', 0.6, 0.6]],
    ray: [['game/ray/cylinder.webp', 0.7, 0.62], ['game/props/ashtray.webp', 0.9, 0.5]],
    nora: [['game/props/candle.webp', 0.4, 0.9], ['game/props/cross.webp', 0.5, 0.8]],
    john: [['game/props/bottle.webp', 0.34, 0.95], ['game/john/shot-empty.webp', 0.4, 0.45]],
    pruitt: [['game/pruitt/tin.webp', 0.7, 0.5], ['game/props/medicine.webp', 0.32, 0.76]],
  };
  const shelfSets: Record<string, THREE.Group> = {};
  for (const [h, list] of Object.entries(SHELF_STUFF)) {
    const g = new THREE.Group(); g.visible = h === 'kessler'; keepShelf.add(g); shelfSets[h] = g;
    list.forEach(([src, w, hh], i) => { const m = cutout(tex(src), w, hh); m.position.set(i ? 0.55 : -0.3, hh / 2, 0.02 + i * 0.01); g.add(m); });
  }
  const shelfBtn = (): HTMLElement | null => stage.querySelector<HTMLElement>('.night .n-shelf');
  riddles.push({ obj: keepShelf, name: 'The shelf by the door', act: () => { anim(450, (k) => { keepShelf.position.y = 3.5 + there(k) * 0.08; }); if (shelfBtn()) shelfBtn()!.click(); else say('Things I got back. Nothing to take down once the night has started.'); } });
  riddles.push({ obj: paperFold, name: 'The Courier, folded to the crossword', act: openRiddle('crossword') });
  // the wall safe (built right of the door, then turned onto the left wall)
  const safe = new THREE.Group(); scene.add(safe);
  const safeBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 2.6), steel); safeBody.position.set(WR - 0.2, 2.2, 7.2); safe.add(safeBody);
  const safeDoor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 2.2), metal); safeDoor.position.set(WR - 0.48, 2.2, 7.2); safe.add(safeDoor);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 20), new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: 0.35, metalness: 0.8 }));
  dial.rotation.z = Math.PI / 2; dial.position.set(WR - 0.58, 2.3, 7.2); safe.add(dial);
  const safeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.6), metal); safeHandle.position.set(WR - 0.58, 1.75, 7.6); safe.add(safeHandle);
  const safeCut = flatten(safe, 'game/props/safe.webp', 1.96, 2.5, WR - 0.1, 2.2, 7.2, -Math.PI / 2);
  safe.rotation.y = Math.PI; safe.position.z = 15.2;   // turned round onto the left wall, front end (z 8.0), away from the door
  riddles.push({ obj: safe, name: 'The wall safe', act: () => { anim(500, sway(safeCut, 0.03)); if (dressed === 'nora') say(NORA_SAFE); else openRiddle('safe')(); } });
  // the cabinet in the front right corner
  const corner = new THREE.Group(); scene.add(corner);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.4, 1.6), wood); cBody.position.set(WR - 1.6, FLOOR + 2.2, WF - 1.0); cBody.castShadow = cBody.receiveShadow = true; corner.add(cBody);
  for (const dx of [-0.66, 0.66]) { const dr = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.9, 0.08), plankMat(0.4, 1, 0x4a3c30)); dr.position.set(WR - 1.6 + dx, FLOOR + 2.2, WF - 1.84); corner.add(dr); }
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.1), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.4, metalness: 0.7 })); lock.position.set(WR - 1.6, FLOOR + 2.4, WF - 1.92); corner.add(lock);
  const cornerCut = flatten(corner, 'game/props/wardrobe.webp', 3.2, 4.6, WR - 1.7, FLOOR + 2.3, WF - 1.86, Math.PI);
  deepen(cornerCut, 1.6, WOOD);
  riddles.push({ obj: corner, name: 'The corner cabinet', act: () => { anim(600, sway(cornerCut, 0.02)); openRiddle('cabinet')(); } });
  // the loose floorboard under the table
  const loose = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 3.2), plankMat(0.3, 1, 0x5a4a3a)); loose.position.set(-2.6, FLOOR + 0.07, 3.4); loose.rotation.set(0, 0.05, 0.03); loose.receiveShadow = true; scene.add(loose);
  riddles.push({ obj: loose, name: 'A floorboard that sits wrong', act: () => { anim(600, (k) => { loose.rotation.z = 0.03 + there(k) * 0.12; }); openRiddle('floor')(); } });

  // a side case arrives as a note under the door: an envelope on the floor there while the game's own (hidden) button exists
  const doorNote = cutout(tex('game/kit/envelope.webp'), 1.3, 1.8); doorNote.rotation.set(-Math.PI / 2, 0, 0.5); doorNote.position.set(WR - 2.2, FLOOR + 0.04, DZ + 0.4); doorNote.scale.setScalar(1.35); doorNote.visible = false; scene.add(doorNote);
  const doorNoteBtn = (): HTMLElement | null => stage.querySelector<HTMLElement>('.night .n-door');
  riddles.push({ obj: doorNote, name: 'Something slipped under the door', act: () => { anim(400, (k) => { doorNote.position.y = FLOOR + 0.04 + there(k) * 0.5; }); doorNoteBtn()?.click(); } });
  // once read, the side case's note hangs pinned on the wall by the door; when its clue is found that is pinned beside
  // it with string between the two. Either opens the note again. (The night screen says which: data-side.)
  const openSide = (): void => { const b = document.createElement('button'); b.dataset.act = 'open'; b.dataset.what = 'side-note'; b.style.display = 'none'; stage.appendChild(b); b.click(); b.remove(); };
  const sideNote = pinned('game/kit/envelope.webp', 1.2, 1.6, WR - 0.06, 2.2, DZ - 3.1, -Math.PI / 2, 0.05); sideNote.visible = false;
  const sideClue = pinned('game/map/print-blank.webp', 1.5, 1.1, WR - 0.06, 4.6, DZ - 3.3, -Math.PI / 2, -0.06); sideClue.visible = false;
  const sideStr = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), yarnMat); sideStr.visible = false; scene.add(sideStr);
  { const pa = new THREE.Vector3(WR - 0.1, 3.0, DZ - 3.1), pb = new THREE.Vector3(WR - 0.1, 4.05, DZ - 3.3); sideStr.scale.y = pa.distanceTo(pb); sideStr.position.copy(pa).add(pb).multiplyScalar(0.5); sideStr.lookAt(pb); sideStr.rotateX(Math.PI / 2); }
  riddles.push({ obj: sideNote, name: 'The note from under the door', act: () => { flick(sideNote); openSide(); } });
  riddles.push({ obj: sideClue, name: 'What the note led to', act: () => { flick(sideClue); openSide(); } });

  // ---- Kessler's office comes alive (Dec 19, data/life.ts; the night screen's data-life says what is there tonight).
  // One new thing a loop: the marks (loop 2), the bench at the enlarger (3), the filing cabinet's locked middle drawer
  // (4), the cat's crack in the wall by the door (5). Pressure's notes hang on the front wall. All paper, no new files.
  type LifeView = { loop: number; tally: number; tallyLine: string; marks: { k: string; line: string; card?: string }[]; drawer: string; bench: number; door: number; pressure: number };
  let life: LifeView | null = null, lifeWas = '', pmaxWas = '';
  // the loop scratch, scratched into the wall beside the door jamb
  const tallyC = document.createElement('canvas'); tallyC.width = 256; tallyC.height = 512;
  const tallyT = canvasTex(tallyC);
  const scratch = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.5), new THREE.MeshStandardMaterial({ map: tallyT, transparent: true, alphaTest: 0.08, roughness: 1 }));
  scratch.position.set(WR - 0.06, FLOOR + 6.6, DZ - 2.4); scratch.rotation.y = -Math.PI / 2; scratch.visible = false; scene.add(scratch);
  const drawTally = (k: number): void => {
    const g = tallyC.getContext('2d')!; g.clearRect(0, 0, 256, 512);
    g.strokeStyle = 'rgba(226,214,186,.8)'; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < k; i++) {
      const grp = Math.floor(i / 5), j = i % 5, x0 = 34 + (grp % 2) * 118, y0 = 30 + Math.floor(grp / 2) * 150;
      g.beginPath();
      if (j < 4) { g.moveTo(x0 + j * 22, y0 + (j % 2) * 4); g.lineTo(x0 + j * 22 + 3, y0 + 110); }
      else { g.moveTo(x0 - 10, y0 + 90); g.lineTo(x0 + 82, y0 + 18); }
      g.stroke();
    }
    tallyT.needsUpdate = true;
  };
  riddles.push({ obj: scratch, get name() { return scratch.visible ? 'Scratches on the door frame' : ''; }, act: () => { flick(scratch); if (life) say(life.tallyLine); } });
  // the marks: prints of whoever put him down pinned by the door, burned cards in an ashtray on the shelf, bottles under it
  const PIN_AT = [[-6.2, 5.3, 0.04], [-7.3, 4.5, -0.05], [-6.8, 3.0, 0.03]] as const;
  const pins = PIN_AT.map(([z, y, t]) => { const m = pinned('game/map/print-fight.webp', 1.5, 1.1, WR - 0.06, y, z, -Math.PI / 2, t); (m.material as THREE.MeshStandardMaterial).color.set(0x9a9086); m.visible = false; return m; });
  const ashtray = cutout(tex('game/props/ashtray.webp'), 0.9, 0.55); ashtray.rotation.y = Math.PI; ashtray.position.set(7.3, 1.68 + 0.275, WF - 0.55); ashtray.visible = false; scene.add(ashtray);
  const ash = [0, 1].map((i) => { const m = cutout(paper(['BURNED'], 0.5, 0.7, { size: 0.09, dim: true }), 0.5, 0.7); (m.material as THREE.MeshStandardMaterial).color.set(0x5e5044); m.rotation.set(0, Math.PI, [0.5, -0.35][i]!); m.position.set(7.0 + i * 0.55, 1.68 + 0.42, WF - 0.62 + i * 0.02); m.visible = false; scene.add(m); return m; });
  const bottles = [0, 1, 2, 3].map((i) => { const m = cutout(tex('game/props/bottle.webp'), 0.34, 0.95); m.rotation.y = -Math.PI / 2 + [0.1, -0.15, 0.2, -0.05][i]!; m.position.set(WR - 0.6 - (i % 2) * 0.25, FLOOR + 0.475, 6.2 + i * 0.42); (m.material as THREE.MeshStandardMaterial).color.set(0xa8a49a); m.visible = false; scene.add(m); return m; });
  const markLine = (k: string, i: number): string => { const ms = (life?.marks ?? []).filter((m) => m.k === k); return ms[ms.length - 1 - i]?.line ?? ''; };
  pins.forEach((m, i) => riddles.push({ obj: m, get name() { return m.visible ? 'A print, pinned where you can see it' : ''; }, act: () => { flick(m); say(markLine('pin', i)); } }));
  riddles.push({ obj: ashtray, get name() { return ashtray.visible ? 'The ashtray' : ''; }, act: () => { const l = markLine('ash', 0); say(l || 'Ash. Just ash.'); } });
  ash.forEach((m, i) => riddles.push({ obj: m, get name() { return m.visible ? 'A burned card' : ''; }, act: () => say(markLine('ash', i)) }));
  bottles.forEach((m, i) => riddles.push({ obj: m, get name() { return m.visible ? 'An empty bottle' : ''; }, act: () => { anim(500, (k) => { m.rotation.z = Math.sin(k * Math.PI * 3) * 0.08 * (1 - k); }); say(markLine('bottle', i)); } }));
  // the cat's door: a crack of dark in the right wall past the coat, under the keepsake shelf, red light behind it, the cat sitting in it
  const crack = new THREE.Group(); crack.visible = false; scene.add(crack);
  { const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 5.6), new THREE.MeshBasicMaterial({ color: 0x3a0906, transparent: true, opacity: 0.85 })); glow.position.set(WR - 0.03, FLOOR + 2.8, DZ + 5.6); glow.rotation.y = -Math.PI / 2; crack.add(glow);
    const gap = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 5.2), new THREE.MeshBasicMaterial({ color: 0x020101 })); gap.position.set(WR - 0.05, FLOOR + 2.6, DZ + 5.6); gap.rotation.y = -Math.PI / 2; crack.add(gap); }
  const doorCat = catCutout(1.0, 1.11); doorCat.position.set(WR - 0.95, FLOOR + 0.56, DZ + 5.6); doorCat.rotation.y = -Math.PI / 2; crack.add(doorCat);
  riddles.push({ obj: crack, name: 'A crack in the wall, and the cat in it', act: () => { anim(600, (k) => { doorCat.position.y = FLOOR + 0.56 + there(k) * 0.2; }); openWhat('catdoor'); } });
  // Pressure: notes nailed on a plank on the front wall, right of the shelf
  const pBoard = new THREE.Group(); pBoard.position.set(10.0, 2.5, WF - 0.07); pBoard.rotation.y = Math.PI; pBoard.visible = false; scene.add(pBoard);
  { const plank = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9), plankMat(1, 0.5, 0x6a5a48)); pBoard.add(plank);
    const head = cutout(paper(['PRESSURE'], 1.3, 0.32, { size: 0.18 }), 1.3, 0.32); head.position.set(0, 0.74, 0.02); pBoard.add(head); }
  const pNotes = PRESSURE.map((p, i) => { const m = cutout(paper([p.name], 0.6, 0.48, { size: 0.075 }), 0.6, 0.48); m.position.set(-1.32 + (i % 5) * 0.66, 0.22 - Math.floor(i / 5) * 0.56, 0.03); m.rotation.z = [0.05, -0.04, 0.03, -0.06, 0.02][i % 5]!; m.visible = false; pBoard.add(m); return m; });
  riddles.push({ obj: pBoard, name: 'Pressure: notes on the nails', act: () => { flick(pBoard); openWhat('pressure'); } });
  /** Show what tonight's office holds; true when anything changed. */
  const lifeStep = (): boolean => {
    const raw = mode === 'map' && dressed === 'kessler' ? stage.querySelector<HTMLElement>('.night')?.dataset.life ?? '' : '';
    const pmax = document.documentElement.dataset.pmax ?? '';
    if (raw === lifeWas && pmax === pmaxWas) return false;
    lifeWas = raw; pmaxWas = pmax;
    try { life = raw ? JSON.parse(raw) as LifeView : null; } catch { life = null; }
    const L = life;
    scratch.visible = !!L && L.tally > 0; if (L && L.tally > 0) drawTally(L.tally);
    const count = (k: string): number => (L?.marks ?? []).filter((m) => m.k === k).length;
    pins.forEach((m, i) => { m.visible = i < count('pin'); });
    ashtray.visible = !!L && L.tally > 0; ash.forEach((m, i) => { m.visible = i < count('ash'); });
    bottles.forEach((m, i) => { m.visible = i < count('bottle'); });
    crack.visible = !!L?.door;
    pBoard.visible = !!L && (L.pressure > 0 || (L.loop === 1 && Number(pmax) > 0));
    pNotes.forEach((m, i) => { m.visible = !!L && i < L.pressure; });
    return true;
  };
  // the filing cabinet's middle drawer (loop 4) and the enlarger's bench (loop 3) open their sheets once they are on;
  // before that they only talk, as they always did
  for (const [obj, sheet, onName] of [[cab, 'drawer', 'The middle drawer: a three-number lock'], [enl, 'bench', 'The enlarger: print a kept card']] as const) {
    const look = looks.find((l) => l.obj === obj)!;
    riddles.push({ obj, get name() { return (sheet === 'drawer' ? life?.drawer : life?.bench) ? (sheet === 'drawer' && life?.drawer === 'done' ? 'The middle drawer' : onName) : look.name; }, act: () => {
      if (sheet === 'drawer' ? life?.drawer : life?.bench) { if (sheet === 'drawer') anim(600, sway(cabCut, 0.03)); openWhat(sheet); }
      else { say(look.line); look.play?.(); }
    } });
  }
  // ---- Ray Doyle's old bedroom in Shaw's house (person picked a new photo-cutout room, Dec 11). The same walls and map
  // table, dressed his way: Kessler's darkroom things are hidden and his own stand in their spots. Every piece is a flat
  // cutout of a licensed Adobe Stock photo (art/game/ray/room, ids in art/game/kit/SOURCES.md).
  const RR = 'game/ray/room/';
  const rayRoom = new THREE.Group(); rayRoom.visible = false; scene.add(rayRoom);
  const rayUses: { obj: THREE.Object3D; name: string; act: () => void }[] = [];
  const stand = (src: string, w: number, h: number, x: number, y: number, z: number, ry: number): THREE.Mesh => {
    const c = cutout(tex(RR + src), w, h); c.position.set(x, y, z); c.rotation.y = ry; (c.material as THREE.MeshStandardMaterial).color.set(0xb8b8b8); rayRoom.add(c); return c;
  };
  // the cadet's cot along the left wall, where the sink was: his cards laid out on it
  const bed = stand('bed.webp', 7.2, 4.4, WL + 2.4, FLOOR + 2.2, 0, Math.PI / 2);
  deepen(bed, 2.0, WOOD, 0.7);
  const bedLine = { line: RAY_BEDROOM[0]! };
  rayUses.push({ obj: bed, name: 'The cot: your cards, laid out on it', act: () => { say(bedLine.line); clickIn('[data-what="n-deck"]')(); } });
  // the footlocker at the foot of the cot, a brass padlock on it (the class photo riddle)
  const locker = stand('locker.webp', 2.3, 2.2, WL + 2.6, FLOOR + 1.1, 5.4, Math.PI / 2);
  deepen(locker, 1.6, METAL);
  rayUses.push({ obj: locker, name: 'The footlocker: a brass padlock, four numbers', act: () => { anim(500, sway(locker, 0.03)); openWhat('rriddle-photo'); } });
  // the class photo over the cot
  const classPhoto = pinned(RR + 'classphoto.webp', 1.5, 2.0, WL + 0.06, 4.6, -1.6, Math.PI / 2, 0.03); scene.remove(classPhoto); rayRoom.add(classPhoto);
  rayUses.push({ obj: classPhoto, name: 'The academy class photo', act: () => { flick(classPhoto); openWhat('rriddle-photo'); } });
  // the desk in the back left corner (the enlarger's spot) with the portable typewriter on it
  const desk = stand('desk.webp', 4.4, 3.0, WL + 3.6, FLOOR + 1.5, WB + 2.9, 0);
  deepen(desk, 2.2, WOOD);
  const tw = stand('typewriter.webp', 1.9, 1.04, WL + 3.6, FLOOR + 3.0 + 0.42, WB + 3.0, 0);
  rayUses.push({ obj: tw, name: 'The portable typewriter', act: () => { anim(500, sway(tw, 0.03)); openWhat('rriddle-typewriter'); } });
  // what he calls his father shows his Loyalty (Script): low, middle, high. Written in the loose-ends thread, OK'd Dec 11.
  const RAY_DESK = ['The lieutenant marked my answers in red at this desk. He knew all the right answers. He\u2019d had practice.',
    'I studied for the exam at this desk. My father marked my answers in red. He was always sure of the answers.',
    'I studied for the sergeant\u2019s exam at this desk. Pop marked my answers in red and said I\u2019d pass. I passed.'];
  const RAY_DRESSER = ['Mother\u2019s sewing tin, top drawer. Shaw keeps it the way he keeps everything: where nobody looks.',
    'Mother\u2019s sewing tin is still in the top drawer. My father never moved it. He never moves anything.',
    'Two shirts, one tie, and Mother\u2019s sewing tin in the top drawer. Pop never moved it.'];
  const loyal = (): number => { const v = Number(stage.querySelector<HTMLElement>('.night')?.dataset.loyal ?? 2); return v >= 0 && v <= 2 ? v : 2; };
  rayUses.push({ obj: desk, name: 'Your old desk', act: () => { flick(desk); say(RAY_DESK[loyal()]!); } });
  // the dresser in the back right corner (the filing cabinet's spot) with Mother's radio on top
  const dresser = stand('dresser.webp', 3.4, 3.2, WR - 1.4, FLOOR + 1.6, WB + 2.6, 0);
  deepen(dresser, 2.0, WOOD);
  const rradio = stand('radio.webp', 2.0, 1.22, WR - 1.4, FLOOR + 3.2 + 0.52, WB + 2.7, 0);
  rayUses.push({ obj: rradio, name: 'Mother\u2019s radio', act: () => { anim(900, (k) => { rradio.rotation.z = Math.sin(k * Math.PI * 8) * 0.012 * (1 - k); }); openWhat('rriddle-radio'); } });
  rayUses.push({ obj: dresser, name: 'The dresser', act: () => { flick(dresser); say(RAY_DRESSER[loyal()]!); } });
  // the closet in the front right corner: a hatch in its ceiling, a pull string hanging down
  const hatch = new THREE.Group(); hatch.position.set(WR - 2.6, CEIL - 0.03, WF - 2.6); rayRoom.add(hatch);
  { const lid = cutout(shape(300, 300, (g) => { g.beginPath(); g.rect(12, 12, 276, 276); g.fill(); g.stroke(); }), 2.4, 2.4); lid.rotation.x = Math.PI / 2; hatch.add(lid);
    const cordT = shape(40, 600, (g) => { g.beginPath(); g.rect(16, 0, 8, 560); g.fill(); g.stroke(); g.beginPath(); g.arc(20, 572, 18, 0, Math.PI * 2); g.fill(); g.stroke(); });
    const pull = cutout(cordT, 0.22, 2.6); pull.position.set(0.6, -1.3, 0.6); pull.rotation.y = -Math.PI / 4; hatch.add(pull); }
  { const lamp2 = new THREE.PointLight(0xe9dcb8, 30, 9, 1.4); lamp2.position.set(WR - 4, 4.5, WF - 4); rayRoom.add(lamp2); }
  rayUses.push({ obj: hatch, name: 'A hatch in the closet ceiling', act: () => { anim(600, (k) => { hatch.rotation.x = there(k) * 0.05; }); openWhat('rriddle-hatch'); } });
  // ---- John Doe's drunk tank (person picked a photo-cutout room, Dec 11). Same walls and map table: the slat bench where
  // the sink was, the tally wall scratched over it, a row of bricks over the drain in the back left corner, and bars
  // across the front of the room with the sergeant's shelf of property envelopes behind them. Flat cutouts of licensed
  // Adobe Stock photos (art/game/john/room, ids in art/game/kit/SOURCES.md).
  const TANK_BUCKET = 'The bucket. Somebody had a worse night than me. Might\u2019ve been me.';   // loose-ends thread, OK'd Dec 11
  const johnRoom = new THREE.Group(); johnRoom.visible = false; scene.add(johnRoom);
  const johnUses: { obj: THREE.Object3D; name: string; act: () => void }[] = [];
  const jstand = (src: string, w: number, h: number, x: number, y: number, z: number, ry: number): THREE.Mesh => {
    const c = cutout(tex(src), w, h); c.position.set(x, y, z); c.rotation.y = ry; (c.material as THREE.MeshStandardMaterial).color.set(0xb0b0b0); johnRoom.add(c); return c;
  };
  const tankLine = { line: TANK_ROOM[0]! };
  const jbench = jstand('game/john/room/bench.webp', 7.6, 5.5, 10.4, FLOOR + 2.75, WB + 1.0, 0);   // along the back wall, right of the board
  johnUses.push({ obj: jbench, name: 'The bench: your napkins, laid out on it', act: () => { say(tankLine.line); clickIn('[data-what="n-deck"]')(); } });
  const tally = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.5), new THREE.MeshStandardMaterial({ map: tex('game/john/room/tally.webp'), color: 0x9a9690, roughness: 0.98, transparent: true, alphaTest: 0.4 }));
  tally.position.set(10.4, 4.4, WB + 0.04); tally.receiveShadow = true; johnRoom.add(tally);
  johnUses.push({ obj: tally, name: 'The tally wall: scratches, rows of them', act: () => { openWhat('jriddle-tally'); } });
  const drain = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshStandardMaterial({ map: tex('game/john/room/drain.webp'), color: 0x8a8680, roughness: 0.6 }));
  drain.rotation.x = -Math.PI / 2; drain.position.set(WL + 4.6, FLOOR + 0.02, WB + 2.4); drain.receiveShadow = true; johnRoom.add(drain);
  johnUses.push({ obj: drain, name: 'The drain grate: four bolts', act: () => { anim(500, (k) => { drain.position.y = FLOOR + 0.02 + there(k) * 0.04; }); openWhat('jriddle-drain'); } });
  // a row of bricks low on the back wall over the drain; the third one sits proud of the others
  const bricks = new THREE.Group(); johnRoom.add(bricks);
  let looseBrick: THREE.Mesh | null = null;
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) {
    const b = cutout(tex('game/john/room/brick.webp'), 1.9, 0.76); (b.material as THREE.MeshStandardMaterial).color.set(0xa8a8a8);
    const loose = row === 0 && i === 2;
    b.position.set(WL + 2.2 + i * 1.95 + (row ? 0.95 : 0), FLOOR + 1.0 + row * 0.8, WB + (loose ? 0.32 : 0.08)); bricks.add(b);
    if (loose) looseBrick = b;
  }
  johnUses.push({ obj: bricks, name: 'A row of bricks over the drain. One sits proud', act: () => { if (looseBrick) anim(500, sway(looseBrick, 0.03)); openWhat('jriddle-brick'); } });
  // the bars across the front of the room (floor to ceiling), the sergeant's shelf of property envelopes behind them
  for (let i = 0; i < 10; i++) {
    const bars = cutout(tex('game/john/room/bars.webp'), 3.0, RH); (bars.material as THREE.MeshStandardMaterial).color.set(0x2e2b28); bars.position.set(WL + 1.5 + i * 3.0, MID, WF - 2.4); bars.rotation.y = Math.PI;
    bars.raycast = () => { /* you reach through them */ }; johnRoom.add(bars);
  }
  const env = new THREE.Group(); env.position.set(5.5, 1.68, WF - 0.6); johnRoom.add(env);
  for (const [dx, dy, r] of [[-1.0, 0.36, 0.05], [-0.1, 0.4, -0.04], [0.8, 0.34, 0.08]] as const) {
    const e = cutout(tex('game/john/room/envelope.webp'), 1.4, 0.7); (e.material as THREE.MeshStandardMaterial).color.set(0xa8a8a8);
    e.position.set(dx, dy, 0); e.rotation.set(0, Math.PI, r); env.add(e);
  }
  johnUses.push({ obj: env, name: 'The property box: envelopes by year, through the bars', act: () => { anim(500, sway(env, 0.02)); openWhat('jriddle-envelope'); } });
  const bucket = jstand('game/john/room/bucket.webp', 1.7, 1.78, WL + 2.6, FLOOR + 0.89, WF - 4.2, Math.PI * 0.8);
  johnUses.push({ obj: bucket, name: 'The bucket', act: () => { anim(500, sway(bucket, 0.04)); say(TANK_BUCKET); } });
  { const bulb = new THREE.PointLight(0xe9dcb8, 26, 10, 1.4); bulb.position.set(WL + 4, 5.5, WB + 4); johnRoom.add(bulb); }
  // ---- Nora Malone's counting room over the chapel (person picked a photo-cutout room, Dec 11). The Deacon's desk with the
  // adding machine where the sink was, the ledgers she keeps, a window onto the lit chapel, the hymn board beside it, the
  // safe (Kessler's stays: it's the Deacon's here) and his private ledger on the shelf. Cutouts of licensed Adobe Stock
  // photos (art/game/nora/room; the desk is Ray's, ids in art/game/kit/SOURCES.md).
  const noraRoom = new THREE.Group(); noraRoom.visible = false; scene.add(noraRoom);
  const noraUses: { obj: THREE.Object3D; name: string; act: () => void }[] = [];
  const nstand = (src: string, w: number, h: number, x: number, y: number, z: number, ry: number): THREE.Mesh => {
    const c = cutout(tex(src), w, h); c.position.set(x, y, z); c.rotation.y = ry; (c.material as THREE.MeshStandardMaterial).color.set(0xb4b0aa); noraRoom.add(c); return c;
  };
  const countLine = { line: COUNTING_ROOM[0]! };
  deepen(nstand('game/nora/room/desk.webp', 5.0, 3.78, WR - 2.2, FLOOR + 1.89, 8.6, -Math.PI / 2), 1.8, WOOD);   // against the right wall, past the door   // the Deacon's roll-top (Commons, PD)
  const adder = nstand('game/nora/room/adder.webp', 1.8, 1.78, WR - 2.4, FLOOR + 3.78 + 0.85, 7.6, -Math.PI / 2);
  noraUses.push({ obj: adder, name: 'The adding machine: a total on the tape', act: () => { anim(500, sway(adder, 0.03)); openWhat('nriddle-adder'); } });
  const nbooks = nstand('game/nora/room/ledgers.webp', 2.6, 1.02, WR - 2.4, FLOOR + 3.78 + 0.5, 10.1, -Math.PI / 2);
  noraUses.push({ obj: nbooks, name: 'The ledgers: your cards, kept in them', act: () => { say(countLine.line); clickIn('[data-what="n-deck"]')(); } });
  // the window onto the chapel, in the left wall past the desk: the votives lit in a pattern
  const cwin = new THREE.Group(); cwin.position.set(WL + 0.06, 4.4, -6.6); cwin.rotation.y = Math.PI / 2; noraRoom.add(cwin);
  { const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.8), new THREE.MeshStandardMaterial({ map: tex('game/nora/room/chapel.webp'), color: 0x9a948a, emissive: 0x2a2418, roughness: 0.3 }));
    cwin.add(glass);
    const frameT = shape(300, 400, (g) => { g.beginPath(); g.rect(6, 6, 288, 388); g.rect(26, 26, 248, 348); g.fill('evenodd'); g.stroke(); g.beginPath(); g.rect(144, 20, 12, 360); g.rect(20, 194, 260, 12); g.fill(); g.stroke(); });
    const frame = cutout(frameT, 4.0, 5.33); frame.position.z = 0.03; cwin.add(frame);
    const glow = new THREE.PointLight(0xffd9a0, 14, 7, 1.5); glow.position.set(0, 0, 1.2); cwin.add(glow); }
  noraUses.push({ obj: cwin, name: 'The chapel window: the votives lit in a pattern', act: () => { flick(cwin); openWhat('nriddle-window'); } });
  // the hymn board on the back wall, left of the case board: four numbers on paper slips
  const hymn = new THREE.Group(); hymn.position.set(-9.4, 4.0, WB + 0.06); noraRoom.add(hymn);
  { const boardT = shape(200, 340, (g) => { g.beginPath(); g.moveTo(100, 6); g.lineTo(194, 50); g.lineTo(194, 334); g.lineTo(6, 334); g.lineTo(6, 50); g.closePath(); g.fill(); g.stroke(); });
    hymn.add(cutout(boardT, 1.7, 2.9));
    ['77', '104', '312', '29'].forEach((n, i) => { const sl = cutout(paper([n], 1.2, 0.46, { size: 0.3 }), 1.2, 0.46); sl.position.set(0, 0.55 - i * 0.56, 0.03); hymn.add(sl); }); }
  noraUses.push({ obj: hymn, name: 'The hymn board: Sunday\u2019s numbers', act: () => { flick(hymn); openWhat('nriddle-hymns'); } });
  // his private ledger, standing on the shelf by the safe
  const pled = nstand('game/nora/room/ledger-red.webp', 0.9, 1.34, 7.4, 1.68 + 0.67, WF - 0.6, Math.PI);
  nstand('game/nora/room/ledger-green.webp', 0.9, 1.34, 6.5, 1.68 + 0.67, WF - 0.62, Math.PI);
  nstand('game/nora/room/ledger-buff.webp', 0.9, 1.34, 5.6, 1.68 + 0.67, WF - 0.6, Math.PI);
  noraUses.push({ obj: pled, name: 'A red ledger you\u2019ve never been allowed to open', act: () => { anim(500, sway(pled, 0.03)); openWhat('nriddle-ledger'); } });
  // ---- Harold Pruitt's attorney room at the county jail (person picked a photo-cutout room, Dec 11). The guard's desk with
  // the sign-in book and the friend's envelope where the sink was, the frosted glass in the back wall, the 1946 transcript
  // box on the floor by the table. Cutouts of licensed Adobe Stock photos (art/game/pruitt/room; the desk is Ray's, the
  // envelope John's, ids in art/game/kit/SOURCES.md).
  const pruittRoom = new THREE.Group(); pruittRoom.visible = false; scene.add(pruittRoom);
  const pruittUses: { obj: THREE.Object3D; name: string; act: () => void }[] = [];
  const pstand = (src: string, w: number, h: number, x: number, y: number, z: number, ry: number): THREE.Mesh => {
    const c = cutout(tex(src), w, h); c.position.set(x, y, z); c.rotation.y = ry; (c.material as THREE.MeshStandardMaterial).color.set(0xb4b0aa); pruittRoom.add(c); return c;
  };
  const attLine = { line: ATTORNEY_ROOM[0]! };
  const gdesk = pstand('game/pruitt/room/desk.webp', 5.0, 3.4, -10.4, FLOOR + 1.7, WB + 1.2, 0);   // along the back wall, left of the board
  deepen(gdesk, 1.8, WOOD);
  pruittUses.push({ obj: gdesk, name: 'The guard\u2019s desk: your papers, in the drawer', act: () => { say(attLine.line); clickIn('[data-what="n-deck"]')(); } });
  const book = pstand('game/pruitt/room/signin.webp', 2.4, 1.76, -11.2, FLOOR + 3.4 + 0.7, WB + 1.4, -0.25);
  pruittUses.push({ obj: book, name: 'The guard\u2019s sign-in book', act: () => { flick(book); openWhat('priddle-book'); } });
  const penv = pstand('game/pruitt/room/envelope.webp', 1.2, 1.2, -8.9, FLOOR + 3.4 + 0.6, WB + 1.3, 0);
  pruittUses.push({ obj: penv, name: 'The friend\u2019s envelope: the cigarette case it came in', act: () => { anim(500, sway(penv, 0.03)); openWhat('priddle-lining'); } });
  // the frosted glass in the back wall, right of the case board: someone draws on the fog from the other side
  const fogG = new THREE.Group(); fogG.position.set(9.6, 4.0, WB + 0.06); pruittRoom.add(fogG);
  { const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.1), new THREE.MeshStandardMaterial({ map: tex('game/pruitt/room/fog.webp'), color: 0x9c9890, emissive: 0x1a1814, roughness: 0.2 }));
    fogG.add(glass);
    const frameT = shape(460, 310, (g) => { g.beginPath(); g.rect(4, 4, 452, 302); g.rect(22, 22, 416, 266); g.fill('evenodd'); g.stroke(); });
    const frame = cutout(frameT, 4.9, 3.3); frame.position.z = 0.03; fogG.add(frame); }
  pruittUses.push({ obj: fogG, name: 'The frosted glass', act: () => { openWhat('priddle-glass'); } });
  // the transcript box on the floor at the near end of the table, by your feet
  const tbox = pstand('game/pruitt/room/box.webp', 1.7, 2.28, -3.2, FLOOR + 1.14, 6.4, 0.15);
  { const lab = cutout(paper(['1946', 'ABRAMS'], 1.1, 0.6, { size: 0.2 }), 1.1, 0.6); lab.position.set(0, 0.3, 0.02); tbox.add(lab); }
  pruittUses.push({ obj: tbox, name: 'The 1946 transcript, in its box', act: () => { anim(500, sway(tbox, 0.02)); openWhat('priddle-transcript'); } });
  const kesslerOnly: THREE.Object3D[] = [mirror, sink, counter, enl, enlLight, cab, radio, photoG, books, paperFold, phone, safe, corner, loose, spike, cal, coat, hat];
  const KESSLER_LOOKS = ['An old print', 'A newspaper page', 'A clipping', 'A test print', 'The black cat'];
  for (const l of looks) if (KESSLER_LOOKS.some((k) => l.name.startsWith(k))) kesslerOnly.push(l.obj);
  // Each hero's room its own walls, floor, door, window view and chair (person, Dec 11: "never use the same image for
  // objects"). Public-domain / CC0 photos from Wikimedia Commons (art/game/<hero>/room/SOURCES.md); Kessler keeps his.
  type RoomLook = { wall: string; wallRep: number; floor: string; floorRep: number; door: string; win: string; chair: string; chairWH?: [number, number] };
  const HERO_LOOK: Record<string, RoomLook> = {
    ray: { wall: 'game/ray/room/wall.webp', wallRep: 10, floor: 'game/ray/room/floor.webp', floorRep: 7, door: 'game/ray/room/door.webp', win: 'game/ray/room/window.webp', chair: 'game/ray/room/chair.webp' },
    john: { wall: 'game/john/room/wall.webp', wallRep: 8, floor: 'game/john/room/floor.webp', floorRep: 6, door: 'game/john/room/door.webp', win: 'game/john/room/window.webp', chair: 'game/john/room/stool.webp', chairWH: [2.1, 1.84] },
    nora: { wall: 'game/nora/room/wall.webp', wallRep: 12, floor: 'game/nora/room/floor.webp', floorRep: 5, door: 'game/nora/room/door.webp', win: 'game/nora/room/window.webp', chair: 'game/nora/room/chair.webp' },
    pruitt: { wall: 'game/pruitt/room/wall.webp', wallRep: 10, floor: 'game/pruitt/room/floor.webp', floorRep: 5, door: 'game/pruitt/room/door.webp', win: 'game/pruitt/room/window.webp', chair: 'game/pruitt/room/chair.webp', chairWH: [2.4, 3.9] },
  };
  const doorMat0 = door.material as THREE.MeshStandardMaterial, winMap0 = (win.material as THREE.MeshStandardMaterial).map, chairMap0 = (chairCut.material as THREE.MeshStandardMaterial).map;
  const floorMap0 = (floor.material as THREE.MeshStandardMaterial).map, wallMaps0 = walls.map((w) => (w.material as THREE.MeshStandardMaterial).map);
  const lookDoor = new THREE.MeshStandardMaterial({ roughness: 0.9, color: 0x9a948a });
  const dressLook = (hero: string): void => {
    const L = HERO_LOOK[hero];
    walls.forEach((w, i) => { const m = w.material as THREE.MeshStandardMaterial, len = (w.geometry as THREE.PlaneGeometry).parameters.width; m.map = L ? tex(L.wall, [len / L.wallRep, 1]) : wallMaps0[i]!; m.color.set(L ? 0x5a554c : 0x6a6258); m.needsUpdate = true; });
    { const m = floor.material as THREE.MeshStandardMaterial; m.map = L ? tex(L.floor, [(WR - WL) / L.floorRep, (WF - WB) / L.floorRep]) : floorMap0; m.color.set(L ? 0x302a24 : 0x2a241e); m.needsUpdate = true; }
    if (L) { lookDoor.map = tex(L.door); lookDoor.needsUpdate = true; door.material = lookDoor; } else door.material = doorMat0;
    { const m = win.material as THREE.MeshStandardMaterial; m.map = L ? tex(L.win) : winMap0; m.needsUpdate = true; }
    { const m = chairCut.material as THREE.MeshStandardMaterial; m.map = L ? tex(L.chair) : chairMap0; m.needsUpdate = true;
      const [cw, ch] = L?.chairWH ?? [1.86, 3.9]; chairCut.scale.set(cw / 1.86, ch / 3.9, 1); chairCut.position.y = FLOOR + ch / 2; }
  };
  let dressed = '', lastNight = '';
  let safeMap0: THREE.Texture | null = null;
  const dressStep = (): void => {
    const nt = stage.querySelector<HTMLElement>('.night');
    if (!nt) return;
    const hero = nt.dataset.hero ?? 'kessler', lp = Number(nt.dataset.loop ?? 1);
    bedLine.line = RAY_BEDROOM[Math.min(RAY_BEDROOM.length - 1, lp >= 5 ? 2 : lp >= 2 ? 1 : 0)]!;
    attLine.line = ATTORNEY_ROOM[Math.min(ATTORNEY_ROOM.length - 1, lp - 1)]!;
    countLine.line = COUNTING_ROOM[Math.min(COUNTING_ROOM.length - 1, lp - 1)]!;
    tankLine.line = TANK_ROOM[Math.min(TANK_ROOM.length - 1, lp - 1)]!;
    // a new loop (or a new game) starts standing in the room, not leaning over the map (playtest Dec 18)
    const night = `${hero}|${lp}`;
    if (night !== lastNight) { if (lastNight) { if (top) setTop(false); me.x = BX; me.z = 9.2; me.yaw = 0; me.pitch = -0.45; dirty = true; } lastNight = night; }
    if (hero === dressed) return;
    dressed = hero; const own = hero !== 'kessler';
    heroHands(hero); dressLook(hero); dressBoard(hero);
    for (const [h, g] of Object.entries(shelfSets)) g.visible = h === (hero in shelfSets ? hero : 'kessler');
    { const Lo = LAYOUT[hero] ?? LAYOUT.kessler!;
      chairAt.x = Lo.chair[0]; chairAt.z = Lo.chair[1]; chairAt.r = Lo.chair[2]; chair.position.set(chairAt.x, 0, chairAt.z); chair.rotation.y = chairAt.r;
      placeWin(Lo.win[0], Lo.win[1]);
      const [dx, dy, dz] = Lo.deck, nx = dx < WL + 2 ? 1 : dx > WR - 2 ? -1 : 0, nz = nx ? 0 : 1;
      SPOTS.sink.look.set(dx, dy, dz); SPOTS.sink.pos.set(dx + nx * 8.5, 3.6, dz + nz * 8.5); }
    for (const o of kesslerOnly) o.visible = !own;
    rayRoom.visible = hero === 'ray'; johnRoom.visible = hero === 'john'; noraRoom.visible = hero === 'nora'; pruittRoom.visible = hero === 'pruitt';
    safe.visible = !own || hero === 'nora';
    { // the Deacon's safe in Nora's room is his own iron box, not Kessler's (playtest round 3)
      const m = safeCut.material as THREE.MeshStandardMaterial;
      safeMap0 ??= m.map; m.map = hero === 'nora' ? tex('game/nora/room/safe.webp') : safeMap0; m.needsUpdate = true;
      safeCut.scale.x = hero === 'nora' ? 1.4 / 1.96 : 1; }
    sign.visible = !own;   // DARKROOM / KEEP OUT is Kessler's door only   // the Deacon's safe in Nora's counting room
    lampCut.visible = !own && !top;
    dirty = true; renderer.shadowMap.needsUpdate = true;
  };
  // dim bone-yellow light in each corner you can turn to, and the red bulb reaching the walls when it flashes
  for (const [x, y, z] of [[0, 6.5, WB + 3.5], [WL + 4, 5.5, 0], [WR - 4.5, 4.5, 0.5], [0, 6, WF - 4]] as const) { const p = new THREE.PointLight(0xe9dcb8, 48, 0, 1.3); p.position.set(x, y, z); scene.add(p); }
  const redRoom = new THREE.PointLight(0xff2a18, 0, 0, 1.2); redRoom.position.copy(lamp.position); scene.add(redRoom);

  // where the camera goes when a screen opens on one of the walls
  type Spot = 'table' | 'wall' | 'sink' | 'door';
  // where each hero's own things lie (the deck screen looks there), the chair and the window: each room its own layout
  const LAYOUT: Record<string, { deck: [number, number, number]; chair: [number, number, number]; win: [number, number] }> = {
    kessler: { deck: [WL + 0.5, 1.7, 0.2], chair: [-6.5, 9.6, 0.5], win: [-4, 3.2] },
    ray: { deck: [WL + 0.5, 1.7, 0.2], chair: [WL + 3.6, WB + 5.4, Math.PI + 0.3], win: [-10, 3.4] },
    john: { deck: [10.4, 1.7, WB + 0.5], chair: [6.5, 8.4, -0.4], win: [-12, 5.2] },
    nora: { deck: [WR - 0.5, 1.7, 8.6], chair: [WR - 5.2, 8.0, -1.2], win: [0, 3.6] },
    pruitt: { deck: [-10.4, 1.7, WB + 0.5], chair: [-10.2, WB + 4.6, Math.PI], win: [-7, 4.2] },
  };
  const SPOTS: Record<Exclude<Spot, 'table'>, { pos: THREE.Vector3; look: THREE.Vector3 }> = {
    wall: { pos: new THREE.Vector3(0, CB.y, CB.z + 10), look: new THREE.Vector3(0, CB.y, CB.z) },
    sink: { pos: new THREE.Vector3(WL + 9, 3.6, 0.2), look: new THREE.Vector3(WL + 0.5, 1.7, 0.2) },
    door: { pos: new THREE.Vector3(WR - 6, 1.7, 4.2), look: new THREE.Vector3(WR, 0.8, -6.4) },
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

  // ---- walking: WASD, the mouse turns your head, Space lifts you over the table to read the map
  const EYE = 4.0, SPEED = 6.5;
  const me = { x: BX, z: 9.2, yaw: 0, pitch: -0.45 };
  if (import.meta.env.DEV) (window as unknown as { __roomMe: unknown }).__roomMe = me;   // for the test scripts
  let top = false;
  const held = new Set<string>();
  const solid = (x: number, z: number): boolean =>
    x < WL + 0.9 || x > WR - 0.9 || z < WB + 0.9 || z > WF - 0.9 ||
    (x > -9.3 && x < 9.3 && z > -6.3 && z < 6.3) ||                  // the table
    (FOOT[dressed] ?? FOOT.kessler!)(x, z);
  // what stands on the floor in each hero's room (each room is laid out its own way, person Dec 11)
  const FOOT: Record<string, (x: number, z: number) => boolean> = {
    kessler: (x, z) => (x < SX + 2.0 && z > -5.3 && z < 5.3) || (x < WL + 6.3 && z < WB + 3.6) || (x > WR - 3.2 && z < WB + 3.4) || (x > WR - 3.8 && z > WF - 2.8),
    ray: (x, z) => (x < WL + 4.2 && z > -4.0 && z < 4.0) || (x < WL + 6.3 && z < WB + 4.4) || (x > WR - 3.4 && z < WB + 4.0) || (x > WR - 3.8 && z > WF - 3.8),
    john: (x, z) => z > WF - 3.1 || (x > 6.2 && z < WB + 2.8),
    nora: (x, z) => x > WR - 3.8 && z > 5.8,
    pruitt: (x, z) => x < -7.4 && z < WB + 3.0,
  };
  const busy = (): boolean => mode !== 'map' || !!veil?.querySelector('.scr, .pop, .office') || spotNow() !== 'table';
  const typing = (t: EventTarget | null): boolean => { const e = t as HTMLElement | null; return !!e && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' || e.isContentEditable); };
  window.addEventListener('keydown', (ev) => {
    if (typing(ev.target) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (busy()) return;
    if (ev.code === 'Space') { setTop(!top); ev.preventDefault(); return; }
    if (ev.code === 'KeyE' || ev.code === 'Enter') { if (!top) { use(); ev.preventDefault(); } return; }
    if (/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(ev.code)) {
      held.add(ev.code); ev.preventDefault();
      if (top && /Key[WASD]|Arrow/.test(ev.code)) setTop(false);   // start walking: you come down from the top view
    }
  });
  // Escape or a right-click also brings you down from the top view (before Escape can open the notebook)
  window.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !top || busy()) return;
    setTop(false); ev.preventDefault(); ev.stopImmediatePropagation();
  }, true);
  stage.addEventListener('contextmenu', (ev) => {
    if (!top || busy()) return;
    setTop(false); ev.preventDefault();
  });
  window.addEventListener('keyup', (ev) => { held.delete(ev.code); });
  window.addEventListener('blur', () => held.clear());
  function setTop(on: boolean): void {
    top = on; dirty = true; if (on) { didTop = true; if (didWalk) teachSoon(); }
    lampCut.visible = cord.visible = cone.visible = !on; if (dressed && dressed !== 'kessler') lampCut.visible = false;
    document.documentElement.classList.toggle('room-top', on);
  }
  // the view follows the cursor: it leans toward where you point, and pushing to a screen edge keeps turning you
  const cur = { x: 0, y: 0, inside: false };
  // while a puzzle sheet or the phone is open the view holds still (it doesn't follow the cursor)
  const sheetOpen = (): boolean => !!veil?.querySelector('.office, .pop');
  stage.addEventListener('mousemove', (ev) => {
    if (sheetOpen()) { held.clear(); return; }
    const r = stage.getBoundingClientRect();
    cur.x = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1));
    cur.y = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1));
    cur.inside = true;
    if (!busy() && !top) { dirty = true; aimNoteAt(ev.clientX - r.left, ev.clientY - r.top, r.width / 1280); }
  });
  stage.addEventListener('mouseleave', () => { cur.inside = false; });
  canvas.addEventListener('click', () => { if (!busy() && !top) use(); });
  const EDGE = 0.78;
  function edgeTurn(dt: number): void {
    if (!cur.inside || busy() || top) return;
    const ex = Math.abs(cur.x) > EDGE ? Math.sign(cur.x) * (Math.abs(cur.x) - EDGE) / (1 - EDGE) : 0;
    if (ex) { me.yaw -= ex * 1.6 * dt; dirty = true; }
  }
  const lookYaw = (): number => me.yaw - (lessMotion() ? 0 : cur.x * 0.25);
  const lookPitch = (): number => Math.max(-1.45, Math.min(1.2, me.pitch - cur.y * 0.3));

  // ---- hands, the aim dot and the note that names what you look at
  const ui3 = document.createElement('div');
  ui3.id = 'room-ui';
  ui3.innerHTML = '<div class="aim"></div><div class="aim-note"><span></span></div>' +
    '<div class="rh rh-l"><img class="rh-open" src="game/kessler/handOpen.webp" alt=""></div>' +
    '<div class="rh rh-r"><img class="rh-open" src="game/kessler/handOpen.webp" alt=""><img class="rh-point" src="game/kessler/handPoint.webp" alt=""></div>' +
    '<button class="top-back" type="button">BACK</button>';   // the corner BACK presses this one while you look down at the map
  stage.appendChild(ui3);
  ui3.querySelector('.top-back')!.addEventListener('click', () => { if (top) setTop(false); });
  // each hero reaches with their own sleeves and hands (their puppet's pieces); Kessler keeps his two photos
  const KESSLER_HANDS = [ui3.querySelector('.rh-l')!.innerHTML, ui3.querySelector('.rh-r')!.innerHTML];
  function heroHands(hero: string): void {
    const l = pzArm(hero, ['foreB', 'fistB'], 400, 'rh-open'), o = pzArm(hero, ['foreF', 'fistF'], 400, 'rh-open'), pt = pzArm(hero, ['foreF', 'pointF'], 420, 'rh-point');
    ui3.querySelector('.rh-l')!.innerHTML = l && o && pt ? l : KESSLER_HANDS[0]!;
    ui3.querySelector('.rh-r')!.innerHTML = l && o && pt ? o + pt : KESSLER_HANDS[1]!;
    ui3.classList.toggle('own-hands', !!(l && o && pt));
    void pzCanvas(hero, ['foreF', 'pointF'], true).then((c) => {
      if (dressed !== hero) return;
      const m = handM.material as THREE.MeshStandardMaterial;
      m.map = c ? canvasTex(c) : handTex; m.needsUpdate = true;
      handM.scale.set(c ? (c.width / c.height) * 4.43 / 1.5 : 1, 1, 1); dirty = true;
    });
  }
  const aimNote = ui3.querySelector<HTMLElement>('.aim-note span')!;
  // you have to walk up to a thing to use it: nothing lights up or answers a click from across the room (asked Dec 11)
  const ARM = 7.5;
  const ray = new THREE.Raycaster(); ray.far = ARM + 3;   // the night's tip slips reach a little further than the arm (the rest is cut to ARM in aimAt)
  const center = new THREE.Vector2(0, 0);
  const aimNoteEl = ui3.querySelector<HTMLElement>('.aim-note')!;
  function aimNoteAt(x: number, y: number, k: number): void { aimNoteEl.style.left = `${x / k}px`; aimNoteEl.style.top = `${y / k + 26}px`; }
  type Use = { obj: THREE.Object3D; name: string; act: () => void };
  /** Seen only if it and every group it sits in are shown (a hidden dressing's things can't be aimed at). */
  const shown = (o: THREE.Object3D | null): boolean => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const clickIn = (sel: string) => (): void => { stage.querySelector<HTMLElement>(`.night ${sel}`)?.click(); };
  const fixed: Use[] = [
    { obj: cb, name: 'Case board', act: clickIn('[data-what="case"]') },
    { obj: sink, name: 'The sink: your deck, drying on the line', act: clickIn('[data-what="n-deck"]') },
    { obj: counter, name: 'The sink: your deck, drying on the line', act: clickIn('[data-what="n-deck"]') },
    { obj: doorG, name: 'The door: pause, settings, quit', act: clickIn('[data-what="pause"]') },
    { obj: board, name: 'The map: look down at it (Space)', act: () => setTop(true) },
    ...riddles,
    ...rayUses,
    ...johnUses,
    ...noraUses,
    ...pruittUses,
    ...looks.map((l) => ({ obj: l.obj, name: l.name, act: () => { say(l.line); if (l.play) l.play(); else flick(l.obj); } })),
  ];
  const sayEl = document.createElement('div'); sayEl.className = 'say'; ui3.appendChild(sayEl);
  let sayT = 0;
  function say(line: string): void { sayEl.textContent = line; sayEl.classList.add('on'); clearTimeout(sayT); sayT = window.setTimeout(() => sayEl.classList.remove('on'), Math.max(3800, line.length * 60)); }
  let aimed: Use | null = null;
  function aimAt(): void {
    let found: Use | null = null;
    if (!top && !busy()) {
      center.set(cur.x, -cur.y); ray.setFromCamera(center, camera);
      const list: Use[] = [...fixed];
      for (const h of hits) list.push({ obj: h.obj, name: h.el.dataset.tip || h.el.getAttribute('title') || h.el.textContent?.replace(/\s+/g, ' ').trim() || '', act: () => useHit(h) });
      for (let i = list.length - 1; i >= 0; i--) if (!shown(list[i]!.obj)) list.splice(i, 1);
      const objs = list.map((u) => u.obj);
      const hit = ray.intersectObjects(objs, true)[0];
      if (hit) { let o: THREE.Object3D | null = hit.object; while (o && !objs.includes(o)) o = o.parent; found = list.find((u) => u.obj === o) ?? null; }
      if (found && hit && hit.distance > ARM && !slips.some((s2) => s2.m === found!.obj)) found = null;
    }
    if (found?.obj !== aimed?.obj || found?.name !== aimed?.name) {
      aimed = found;
      aimNote.textContent = found?.name ?? '';
      ui3.classList.toggle('on-thing', !!found);
      canvas.style.cursor = found ? 'pointer' : '';
      hovered = found && hits.some((h) => h.obj === found!.obj) ? found.obj : null;
    }
  }
  function walk(dt: number): void {
    if (busy() || top || !held.size || dive) return;
    const f = (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0) - (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0);
    const sd = (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0);
    const tr = (held.has('ArrowLeft') ? 1 : 0) - (held.has('ArrowRight') ? 1 : 0);
    if (tr) { me.yaw += tr * 2.2 * dt; dirty = true; }
    if (!f && !sd) return;
    if (!didWalk) { didWalk = true; if (didTop) teachSoon(); }
    const sp = SPEED * (held.has('ShiftLeft') || held.has('ShiftRight') ? 1.6 : 1) * dt / Math.hypot(f, sd);
    const sy = Math.sin(me.yaw), cy = Math.cos(me.yaw);
    const dx = (-sy * f + cy * sd) * sp, dz = (-cy * f - sy * sd) * sp;
    if (!solid(me.x + dx, me.z)) me.x += dx;          // slide along whatever stops you
    if (!solid(me.x, me.z + dz)) me.z += dz;
    shoveChair();
    dirty = true;
    // footsteps on the boards, quicker when he hurries
    const now = performance.now(), stride = held.has('ShiftLeft') || held.has('ShiftRight') ? 360 : 520;
    if (now - lastStep > stride) { lastStep = now; footstep(); }
    ui3.classList.add('walking'); clearTimeout(walkT); walkT = window.setTimeout(() => ui3.classList.remove('walking'), 160);
  }
  /** The chair no longer blocks the way (playtest round 3): walk into it and it scrapes aside, unless a wall or the
   *  table is behind it; then you stop. */
  function shoveChair(): void {
    const R = 1.5, d = Math.hypot(me.x - chairAt.x, me.z - chairAt.z);
    if (d >= R) return;
    const ux = d > 0.01 ? (chairAt.x - me.x) / d : 0, uz = d > 0.01 ? (chairAt.z - me.z) / d : 1, push = R - d;
    const nx = chairAt.x + ux * push, nz = chairAt.z + uz * push;
    const free = (x: number, z: number): boolean => x > WL + 1.4 && x < WR - 1.4 && z > WB + 1.4 && z < WF - 1.4 && !(x > -10.2 && x < 10.2 && z > -7.2 && z < 7.2) && !(FOOT[dressed] ?? FOOT.kessler!)(x, z);
    if (free(nx, nz)) { chairAt.x = nx; chairAt.z = nz; }
    else if (free(nx, chairAt.z)) chairAt.x = nx;
    else if (free(chairAt.x, nz)) chairAt.z = nz;
    else { me.x = chairAt.x - ux * R; me.z = chairAt.z - uz * R; return; }   // pinned against something: it won't go
    chair.position.set(chairAt.x, 0, chairAt.z);
    if (performance.now() - scrapeAt > 700) { scrapeAt = performance.now(); sfx('slide', { vol: 0.5, rate: 0.7 }); }
  }
  let scrapeAt = 0;
  let lastStep = 0, doorWas = 0;
  let sideWas = '';
  let walkT = 0, awayWas = false, doorOpen = 0, nudgeT = 0, didWalk = false, didTop = false;
  // How the night works, in the hero's own words: once he can walk and lean over the map, standing
  // idle at the table brings the next thing he'd remind himself of, each said once (kept across loops).
  // The person asked for real instructions in the darkroom (Dec 11); no key-hint bars.
  const TEACH = [
    'The next row of pins is where I can go tonight. Down my own lane is a short walk; every lane I cross costs me more.',
    'Small print, and my eyes aren\'t what they were. Hold Z and the glass comes up close. Let go and it\'s back in my pocket.',
    'A pin turned face down is a place I haven\'t heard about. I find out what it is when I walk in.',
    `Every counter costs me ${NIGHT.stopMinutes} minutes, the first time I do anything there. The clock on the wall is all I get. At six it\'s over, either way.`,
    'Cash goes at the counters: the diner, the pawn shop, the pub. A fight in the street puts some back in my pocket, if I win it.',
    'What I\'ve proved goes on the board on the back wall. My cards are by the sink, if I want to count what I carry.',
    'The worse I play it, the redder this room gets. I notice. I don\'t say anything.',
  ];
  const taught = (): number => Number(localStorage.getItem('dr-taught') ?? 0) || 0;
  function teachSoon(): void {
    window.clearTimeout(nudgeT);
    if (taught() >= TEACH.length) return;
    nudgeT = window.setTimeout(() => {
      if (mode !== 'map') return;
      if (busy() || top || sayEl.classList.contains('on')) { teachSoon(); return; }
      const i = taught(); if (i >= TEACH.length) return;
      say(TEACH[i]!); localStorage.setItem('dr-taught', String(i + 1)); teachSoon();
    }, 14000);
  }
  function use(): void {
    if (!aimed) return;
    ui3.classList.remove('reach'); void ui3.offsetWidth; ui3.classList.add('reach');
    const a = aimed.act;
    setTimeout(a, lessMotion() ? 0 : 160);
  }

  // ---- redraw when the night screen changes
  let queued = false;
  const queue = (): void => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; void rebuild(); }); };
  // watch only the HUD (where night.ts writes the map), never our own hit boxes
  new MutationObserver(queue).observe(stage.querySelector('#hud') ?? stage, { childList: true, subtree: true });
  void document.fonts?.ready.then(queue);
  for (const im of Object.values(PAPER_KIT)) if (!im.complete) im.addEventListener('load', queue, { once: true });   // the real paper slips, once loaded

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
    if (sheetOpen()) { held.clear(); return; }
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
      // walking the office: a thing on the table only answers once you are close (the top view and the stop rooms are always in reach)
      h.obj.getWorldPosition(v);
      // things on the floor (the file slid under the door) are measured flat, so you can bend for them
      const reach = v.y < FLOOR + 0.6 ? Math.hypot(camera.position.x - v.x, camera.position.z - v.z) : camera.position.distanceTo(v);
      const far = mode === 'map' && !top && reach > ARM;
      s.pointerEvents = far ? 'none' : '';
      if (far && hovered === h.obj) hovered = null;
    }
  }

  // ---- on the map your hand does the work: it reaches for what you use, and carries the hat to the stop you pick
  const handG = new THREE.Group(); handG.visible = false; scene.add(handG);
  const handTex = tex('game/kessler/handPoint.webp');
  const handM = cutout(handTex, 1.5, 4.43); handM.rotation.set(-Math.PI / 2, 0, -0.25); handM.position.set(0.5, 0, 2.1); handG.add(handM);
  let grab: { t0: number; from: THREE.Vector3; at: THREE.Vector3; to: THREE.Vector3 | null; carry: THREE.Object3D | null; cFrom: THREE.Vector3; act: (() => void) | null } | null = null;
  const REACH = 380, CARRY = 520, BACK = 300;
  function grabThen(obj: THREE.Object3D, act: () => void, carryTo?: THREE.Object3D): void {
    if (grab) return;
    if (lessMotion()) { act(); return; }
    const at = new THREE.Vector3(); obj.updateMatrixWorld(); obj.getWorldPosition(at); at.y = Math.max(at.y, 0) + 0.35;
    const carry = carryTo && hatLink ? hatLink.mesh : null;
    let to: THREE.Vector3 | null = null;
    if (carry && carryTo) { at.copy(carry.position); at.y = 0.45; to = new THREE.Vector3(); carryTo.updateMatrixWorld(); carryTo.getWorldPosition(to); to.y = 0.45; to.z += 0.35; }
    const from = new THREE.Vector3(at.x + 2.5, 2.2, 9);
    sfx('draw', { at: REACH / 1000 - 0.05, rate: 0.85 }); // his hand takes hold of the paper
    grab = { t0: performance.now(), from, at, to, carry, cFrom: carry ? carry.position.clone() : new THREE.Vector3(), act };
    handG.visible = true; dirty = true;
  }
  /** Moves the hand along; true while it is still going (so the frame redraws). */
  function grabStep(now: number): boolean {
    if (!grab) return false;
    const t = (now - grab.t0) / ((import.meta.env.DEV && (window as unknown as { __slow?: number }).__slow) || 1), ease = (k: number): number => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    const carryMs = grab.to ? CARRY : 0;
    if (t < REACH) handG.position.lerpVectors(grab.from, grab.at, ease(t / REACH));
    else if (t < REACH + carryMs) {
      const e = ease((t - REACH) / carryMs);
      handG.position.lerpVectors(grab.at, grab.to!, e); handG.position.y += Math.sin(e * Math.PI) * 0.6;
      if (grab.carry) { grab.carry.position.set(handG.position.x - (grab.at.x - grab.cFrom.x), 0.12 + Math.sin(e * Math.PI) * 0.6, handG.position.z - (grab.at.z - grab.cFrom.z)); }
    } else {
      if (grab.act) { const a = grab.act; grab.act = null; a(); }
      const e = ease((t - REACH - carryMs) / BACK);
      const end = grab.to ?? grab.at;
      handG.position.lerpVectors(end, grab.from, e);
      if (e >= 1) { handG.visible = false; grab = null; }
    }
    return true;
  }

  // ---- phase 4: diving into a stop. The camera drops into the print you picked and the room goes black; the stop's
  // own scene opens. Coming back, you rise out of the same print to your seat.
  const fade = document.createElement('div');
  fade.id = 'room-fade';
  stage.appendChild(fade);
  let dive: { from: THREE.Vector3; fromLook: THREE.Vector3; to: THREE.Vector3; toLook: THREE.Vector3; t0: number; dur: number; up?: boolean } | null = null;
  let rise: { pos: THREE.Vector3; look: THREE.Vector3 } | null = null, riseNow = false;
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
  // Interrogations: the table across from him takes the place's own surface, darker than the stops' (person, Dec 11).
  // Keyed by the place photo behind the suspect (backdrops.ts ROOM / STREET strips).
  const tableM = table.material as THREE.MeshStandardMaterial, tablePlanks = tableM.map!, tableCol = tableM.color.getHex();
  const FP_LOOK: [string, Surf, number][] = [
    ['8ff30a0a', 'felt', 0x34302e],        // the photo studio
    ['598d5e44', 'marble', 0x5a5650],      // the hotel bar
    ['149cd729', 'grunge', 0x44423c],      // the Courier building
    ['be4a307e', 'mahogany', 0x3c2622],    // the jazz club
    ['f2163da6', 'whitewood', 0x4a4a54],   // the chapel
    ['c223aadf', 'scratched', 0x40362a],   // the pub
    ['9bd17e07', 'mahogany', 0x46302a],    // the bar
    ['0adfe47d', 'steel', 0x464c52],       // the precinct
    ['8d25bc35', 'vintage', 0x3e4044],     // the docks
    ['de6029cc', 'bluewood', 0x343c44],    // the waterfront
    ['6708da26', 'grunge', 0x3a3a36],      // downtown
    ['2cda7094', 'scratched', 0x463e30],   // market street
    ['4a528909', 'mahogany', 0x302228],    // the jazz stage
    ['65f9ea65', 'vintage', 0x3e3a34],     // the hill street
  ];
  const lookTable = (src: string): void => {
    const L = FP_LOOK.find(([id]) => src.includes(id));
    tableM.map = L ? surf(L[1], [1.2, 1.6]) : tablePlanks; tableM.color.set(L ? L[2] : 0x4e443a); tableM.needsUpdate = true;
  };
  const lookTableOff = (): void => { tableM.map = tablePlanks; tableM.color.setHex(tableCol); tableM.needsUpdate = true; };
  const fpBack = (): HTMLImageElement | null => stage.classList.contains('fp') ? stage.querySelector<HTMLImageElement>('#set img.bd-strip') : null;

  // ---- the final fight. It is fought inside the forged photograph, so the photograph is a real sheet of paper here:
  // a wall of it with holes torn through, and the true picture (a negative) hanging a little way behind the holes,
  // so it slides behind them as the view leans. The game sets --torn (0 to 6) on the set as he gives way.
  const tornWall = (w: number, h: number): { g: THREE.Group; set: (v: number) => void } => {
    const g = new THREE.Group();
    const CW = 1320, CH = Math.round(1320 * h / w);
    const fc = document.createElement('canvas'); fc.width = CW; fc.height = CH;
    const bc = document.createElement('canvas'); bc.width = CW; bc.height = CH;
    const ft = canvasTex(fc), bt = canvasTex(bc);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ft, color: 0x8e8980, roughness: 0.95, transparent: true, alphaTest: 0.5 }));
    front.receiveShadow = true; g.add(front);
    const behind = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.04, h * 1.04), new THREE.MeshBasicMaterial({ map: bt, color: 0x848484 }));
    behind.position.z = -0.45; g.add(behind);
    let pic: HTMLImageElement | null = null, was = -1, want = 0;
    const grey = (c: HTMLCanvasElement, neg: boolean): CanvasRenderingContext2D => {
      const x = c.getContext('2d')!; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, CW, CH);
      if (pic && pic.naturalWidth) { x.drawImage(pic, 0, 0, CW, CH); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, CW, CH);
        if (neg) { x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, CW, CH); } }
      else { x.fillStyle = neg ? '#bbb' : '#444'; x.fillRect(0, 0, CW, CH); }
      x.globalCompositeOperation = 'source-over'; return x;
    };
    const draw = (): void => {
      const x = grey(fc, false);
      for (let k = 0; k < TEAR_COUNT; k++) {
        const a = Math.max(0, Math.min(1, want - k)); if (a <= 0) continue;
        const pts = tearPts(k);
        x.beginPath(); pts.forEach(([px, py], i) => { const X = px / 100 * CW, Y = py / 100 * CH; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.closePath();
        x.globalAlpha = a; x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#e4dcc6'; x.lineWidth = 9; x.lineJoin = 'round'; x.stroke();   // the pale ripped edge
        x.globalCompositeOperation = 'destination-out'; x.fill();
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      ft.needsUpdate = true; dirty = true;
    };
    void image(FINAL_ART()[0]).then((im) => { pic = im; grey(bc, true); bt.needsUpdate = true; was = -1; draw(); });
    return { g, set: (v) => { want = v; const q = Math.round(v * 20); if (q !== was) { was = q; draw(); } } };
  };
  const tornNow = (): number => +(stage.querySelector<HTMLElement>('#set')?.style.getPropertyValue('--torn') || 0) || 0;
  let fpTorn: ReturnType<typeof tornWall> | null = null;   // behind the table, for his Denials
  // His Anger is a street fight, in the open: the same paper wall stands at the back of a bare floor, far from the other rooms.
  const AO = new THREE.Vector3(400, 0, 0);
  const ARENA = { pos: new THREE.Vector3(AO.x, 1.6, 9), look: new THREE.Vector3(AO.x, 1.6, -7) };
  let arena: { g: THREE.Group; wall: ReturnType<typeof tornWall>; lights: THREE.Light[] } | null = null;
  // the arena's lights are in the scene from the start, dark until his Anger: adding or hiding a light makes every
  // material rebuild its shader, which froze the game for a moment at each change (Dec 18)
  const arenaLights: THREE.Light[] = (() => {
    const key = new THREE.SpotLight(0xf2ead8, 420, 0, 1.0, 0.8, 1.4); key.position.set(AO.x + 3, 9, 8); key.target.position.set(AO.x, 2, -6);
    const fill = new THREE.PointLight(0xdcd6c8, 60, 40, 1.3); fill.position.set(AO.x - 5, 4, 3);
    scene.add(key, key.target, fill);
    for (const l of [key, fill]) { l.userData.on = l.intensity; l.intensity = 0; }
    return [key, fill];
  })();
  const arenaMake = (): NonNullable<typeof arena> => {
    const g = new THREE.Group(); g.position.copy(AO); scene.add(g);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(46, 30), new THREE.MeshStandardMaterial({ map: tex(FINAL_ART()[1], [3, 5]), color: 0x6c6a66, roughness: 1 }));
    fl.rotation.x = -Math.PI / 2; fl.position.set(0, -0.15, 4); fl.receiveShadow = true; g.add(fl);
    const wall = tornWall(22.7, 6.4); wall.g.position.set(0, 3.03, -7); g.add(wall.g);
    const foot = new THREE.Mesh(new THREE.PlaneGeometry(22.7, 0.07), new THREE.MeshStandardMaterial({ color: 0xcfc4a8, roughness: 1 })); foot.position.set(0, -0.11, -6.99); g.add(foot);
    return { g, wall, lights: arenaLights };
  };

  // ---- the stops as rooms. Each counter stop (pub, diner, pawn shop...) gets a small 3D room of its own, far from the
  // darkroom so neither shows in the other: a back wall, a floor, a real counter and a few things that belong to the
  // place. The game's own counter screen (HTML) is drawn over it and turns with the camera, so buttons stay where
  // they look. You don't walk here: the view leans with the cursor, inside limits.
  const SO = new THREE.Vector3(200, 0, 0);
  const stopG = new THREE.Group(); stopG.position.copy(SO); stopG.visible = false; scene.add(stopG);
  const stopTopM = plankMat(3, 0.6, 0x6a5848), stopFrontM = plankMat(3, 1, 0x2e261f), stopWallM = wallMat(4, 1.4);
  const plankTop = stopTopM.map!, plankFront = stopFrontM.map!;
  // Every stop its own counter and its own shade, so no two look alike (person, Dec 11): [counter top, counter front,
  // top colour, front colour, wall colour]. The photos are grey; the colour gives each place its tint.
  type Look = [top: Surf, front: Surf, tc: number, fc: number, wc: number];
  const STOP_LOOK: Record<string, Look> = {
    PUB: ['mahogany', 'mahogany', 0x9a6a4a, 0x5a3a2a, 0xbd3d09],
    'ALL NIGHT DINER': ['marble', 'steel', 0x7e8482, 0x7e8a8c, 0x23777b],
    'PAWN SHOP': ['scratched', 'grunge', 0x8e8662, 0x5a5034, 0x866e0e],
    CHAPEL: ['whitewood', 'whitewood', 0x9c9888, 0x5a5850, 0x3a3a96],
    'DOCTOR’S BACK ROOM': ['steel', 'whitewood', 0x8a968a, 0x6a7a6c, 0x46924e],
    'BOXING GYM': ['vintage', 'felt', 0xa08a62, 0x6a5840, 0xa86c18],
    DARKROOM: ['felt', 'grunge', 0x5a3030, 0x3e2424, 0xb11105],
    'EVIDENCE ROOM': ['grunge', 'steel', 0x8e928a, 0x5c625c, 0x5c7044],
    'QUIET BOOTH': ['mahogany', 'bluewood', 0x7a5058, 0x3e4a5a, 0x702054],
    precinct: ['steel', 'grunge', 0x8a9096, 0x4e545a, 0x3d5979],
    'hotel-bar': ['marble', 'mahogany', 0x7c7466, 0x4e3428, 0x855d21],
    'jazz-club': ['mahogany', 'bluewood', 0x6a4048, 0x34404e, 0x4a1e76],
    courier: ['grunge', 'scratched', 0x9a968a, 0x5a5648, 0x625e3e],
    studio: ['felt', 'steel', 0x6a6460, 0x50504e, 0x5e564e],
    waterfront: ['vintage', 'bluewood', 0x8a8a80, 0x3e4c54, 0x285c78],
  };
  const lookStop = (kind: string): void => {
    const L = STOP_LOOK[kind];
    stopTopM.map = L ? surf(L[0], [3, 0.6]) : plankTop; stopTopM.color.set(L ? L[2] : 0x6a5848); if (L) stopTopM.color.multiplyScalar(0.58);   // the lamp is close: keep the photo from burning out
    stopFrontM.map = L ? surf(L[1], [3, 0.7]) : plankFront; stopFrontM.color.set(L ? L[3] : 0x2e261f); if (L) stopFrontM.color.multiplyScalar(0.8);
    stopWallM.color.set(L ? L[4] : 0x6a6258);
    stopTopM.needsUpdate = stopFrontM.needsUpdate = true;
  };
  {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), plankMat(4, 10, 0x2a241e)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -3.2, 0); fl.receiveShadow = true; stopG.add(fl);
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), stopWallM); bw.position.set(0, 3.2, -7); bw.receiveShadow = true; stopG.add(bw);
    for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), stopWallM); sw.position.set(sx * 16, 3.2, 0); sw.rotation.y = -sx * Math.PI / 2; stopG.add(sw); }
    { const c = new THREE.Mesh(new THREE.PlaneGeometry(32, 22), new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide })); c.rotation.x = Math.PI / 2; c.position.set(0, 10.2, 4); stopG.add(c);
      dressCeiling(stopG, c, { WL: -16, WR: 16, WB: -7, WF: 15, CEIL: 10.2 }); }
    // The counter is card, not a block: a flat sheet on top, a sheet hanging down the front, and a pale cut edge where they meet.
    const top = new THREE.Mesh(new THREE.PlaneGeometry(30, 4.4), stopTopM); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, 0.55); top.receiveShadow = true; stopG.add(top);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(30, 3.2), stopFrontM); front.position.set(0, -1.6, 2.75); front.receiveShadow = true; stopG.add(front);
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.07), new THREE.MeshStandardMaterial({ color: 0xcfc4a8, roughness: 1 })); edge.position.set(0, -0.035, 2.752); stopG.add(edge);
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.5), plankMat(6, 0.12, 0x3a3028)); bar.position.set(0, -0.4, -6.75); stopG.add(bar);
    const barEdge = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.06), new THREE.MeshStandardMaterial({ color: 0xcfc4a8, roughness: 1 })); barEdge.position.set(0, -0.15, -6.74); stopG.add(barEdge);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.07), new THREE.MeshStandardMaterial({ color: 0xcfc4a8, roughness: 1 })); back.rotation.x = -Math.PI / 2; back.position.set(0, 0.004, -1.62); stopG.add(back);
  }
  const stopLamp = new THREE.SpotLight(0xffd9a0, 300, 0, 1.0, 0.7, 1.4); stopLamp.position.set(SO.x + 2, 6.5, 5.5); stopLamp.target.position.set(SO.x, 1, -4); stopLamp.castShadow = true; stopLamp.shadow.mapSize.set(512, 512); scene.add(stopLamp, stopLamp.target);
  const stopFill = new THREE.PointLight(0xe9dcb8, 70, 40, 1.3); stopFill.position.set(SO.x - 4, 4.5, 2); scene.add(stopFill);
  // dark, not hidden, while away from a stop (see lightOn)
  for (const l of [stopLamp, stopFill]) { l.userData.on = l.intensity; l.intensity = 0; }
  stopLamp.shadow.autoUpdate = false;
  const STOP_CAM = { pos: new THREE.Vector3(SO.x, 1.0, 7.1), yaw: 0.085, pitch: 0.05 };
  const STOP_SIGN = 1;
  const FOCAL = 360 / Math.tan((42 / 2) * Math.PI / 180);
  type Thing = { obj: THREE.Object3D; name: string; line: string; play?: () => void };
  let things: Thing[] = [], stopKind = '';
  const dress = new THREE.Group(); stopG.add(dress);
  const wobble = (o: THREE.Object3D, ax: 'x' | 'y' | 'z' = 'z', amt = 0.1, ms = 900) => (): void => { const r0 = o.rotation[ax]; anim(ms, (k) => { o.rotation[ax] = r0 + Math.sin(k * Math.PI * 4) * amt * (1 - k); }); };
  const hop = (o: THREE.Object3D, amt = 0.25) => (): void => { const y0 = o.position.y; anim(500, (k) => { o.position.y = y0 + there(k) * amt; }); };
  // Everything at a stop is a flat paper cutout of a real picture, like the rest of the game: standing on the counter,
  // lying on it, or pinned to the wall behind. No solid shapes.
  type Where = 'stand' | 'flat' | 'wall' | 'back';
  type PropDef = [src: string, w: number, h: number, x: number, y: number, where: Where, name: string, line: string, move?: 'hop' | 'swing' | 'spin' | 'tip'];
  const K = 'game/kit/', M = 'game/map/', P = 'game/props/';
  /** Cut-out photos made for the stops, with width over height so a prop only names its height. */
  const CUT: Record<string, number> = { bottle: 0.398, mug: 0.84, cup: 1.477, candle: 0.2875, gloves: 0.452, medicine: 0.42, phone: 1.497, box: 1.392, ashtray: 1.646, bag: 1.3525, cross: 0.598, pot: 0.825, can: 0.985, guitar: 0.4645 };
  const cut = (id: string, h: number, x: number, y: number, where: Where, name: string, line: string, move?: PropDef[8]): PropDef => [P + id + '.webp', h * CUT[id], h, x, y, where, name, line, move];
  // Where things can go without hiding behind the counter screen's own paper: S = standing on the counter,
  // B = on the back bar against the wall (low, between the big print and the counter), F = lying on the counter, TOP = the one free patch of wall up high.
  const S = [-2.5, -1.6, 1.7, 2.6, 3.4], B = [-6.9, -5.7, -4.5, -3.3, 3.3, 4.5, 5.7, 6.9, 8.1], TOP: [number, number] = [2.1, 6.15];
  const STOP_PROPS: Record<string, PropDef[]> = {
    PUB: [
      cut('bottle', 1.45, B[0], 0, 'back', 'A bottle on the back bar', 'The label says twelve years. The bottle says last Tuesday.', 'tip'),
      cut('bottle', 1.3, B[1], 0, 'back', 'Another bottle', 'Same stuff, different label.', 'tip'),
      cut('bottle', 1.45, B[2], 0, 'back', 'A third', 'He waters this one. Everybody knows. Nobody says.', 'tip'),
      cut('bottle', 1.45, B[5], 0, 'back', 'The good bottle', 'Poured rarely. Not for me.', 'tip'),
      cut('bottle', 1.3, B[6], 0, 'back', 'A dusty bottle', 'Nobody has asked for it since the war.', 'tip'),
      cut('mug', 0.95, S[0], 0, 'stand', 'A beer', 'Flat. It was poured for somebody who left in a hurry.', 'tip'),
      cut('ashtray', 0.42, S[3], 0, 'stand', 'An ashtray', 'Three brands. Three people sat here tonight.', 'hop'),
      [M + 'bills.webp', 0.9, 0.54, S[1], 0, 'flat', 'Somebody\'s change', 'Left on the bar. Nobody in here is that honest. Somebody is that drunk.', 'hop'],
    ],
    'ALL NIGHT DINER': [
      cut('pot', 1.15, S[0], 0, 'stand', 'The coffee pot', 'It has been on since the war.', 'tip'),
      cut('cup', 0.5, S[2], 0, 'stand', 'A cup', 'Lipstick on the rim. Not the waitress\'s shade.', 'hop'),
      cut('ashtray', 0.4, S[4], 0, 'stand', 'An ashtray', 'Emptied on the hour. This is a clean place.', 'hop'),
      cut('cup', 0.6, B[0], 0, 'back', 'Clean cups', 'Stacked for the morning shift.', 'hop'),
      cut('cup', 0.6, B[1], 0, 'back', 'Clean cups', 'One has a chip. I always get that one.', 'hop'),
      cut('pot', 1.3, B[5], 0, 'back', 'The spare pot', 'For when the first one finally gives up.', 'tip'),
      [K + 'notebook.webp', 0.95, 0.73, S[1], 0, 'flat', 'The order pad', 'Coffee, coffee, coffee, eggs, coffee.', 'hop'],
      [M + 'notice.webp', 1.7, 0.78, TOP[0], TOP[1], 'wall', 'A notice', 'NO CREDIT. Somebody underlined it twice.', 'swing'],
    ],
    'PAWN SHOP': [
      cut('guitar', 1.7, B[0], 0, 'back', 'A guitar', 'Pawned by a man who swore he\'d be back Friday. Which Friday, he didn\'t say.', 'tip'),
      cut('phone', 0.8, B[2], 0, 'back', 'A telephone, for sale', 'It doesn\'t ring. It isn\'t wired to anything.', 'hop'),
      cut('candle', 1.3, B[5], 0, 'back', 'A brass candlestick', 'Half of a pair. The other half is in somebody\'s case file.', 'tip'),
      cut('bag', 1.0, B[7], 0, 'back', 'A leather bag', 'Initials rubbed off the clasp. He does that himself.', 'hop'),
      [K + 'clock-face.webp', 1.1, 1.1, TOP[0], TOP[1], 'wall', 'A pawned clock', 'Stopped. The only honest thing in the shop.', 'swing'],
      [K + 'lighter.webp', 0.42, 0.74, S[3], 0, 'stand', 'A lighter in the tray', 'Engraved. Not to him.', 'tip'],
      cut('box', 0.62, S[0], 0, 'stand', 'A box of rings', 'Every one of them was a promise.', 'hop'),
    ],
    CHAPEL: [
      cut('cross', 1.9, B[6], 0, 'back', 'The cross', 'Plain wood. It doesn\'t ask questions either.', 'tip'),
      cut('candle', 1.4, B[0], 0, 'back', 'A candle', 'Lit for somebody. They all are.', 'tip'),
      cut('candle', 1.2, B[1], 0, 'back', 'A candle', 'Burned low. Somebody has been here a while.', 'tip'),
      cut('candle', 1.4, B[2], 0, 'back', 'A candle', 'Still tall. Lit tonight.', 'tip'),
      cut('candle', 1.25, S[0], 0, 'stand', 'A candle', 'I didn\'t light it.', 'tip'),
      cut('box', 0.6, S[3], 0, 'stand', 'The poor box', 'It rattles. Not much.', 'hop'),
      [K + 'matches.webp', 0.34, 0.74, S[2], 0, 'stand', 'Matches', 'For the candles. A dime in the box, on your honour.', 'tip'],
    ],
    'DOCTOR’S BACK ROOM': [
      cut('bag', 1.05, S[0], 0, 'stand', 'His bag', 'Packed. He could leave town in the time it takes to say so.', 'hop'),
      cut('medicine', 0.8, S[2], 0, 'stand', 'A brown bottle', 'No label. He knows which is which. I hope.', 'tip'),
      cut('medicine', 0.68, S[3], 0, 'stand', 'A brown bottle', 'This one he keeps for himself.', 'tip'),
      cut('medicine', 1.0, B[0], 0, 'back', 'A row of bottles', 'Brown glass, so nobody sees how little is left.', 'tip'),
      cut('medicine', 1.15, B[1], 0, 'back', 'A row of bottles', 'Iodine. That one I know by the sting.', 'tip'),
      cut('medicine', 1.0, B[2], 0, 'back', 'A row of bottles', 'Something for sleep. Popular.', 'tip'),
      cut('bottle', 1.35, B[5], 0, 'back', 'The anaesthetic', 'Rye. Cheaper than ether and he shares it.', 'tip'),
      [K + 'notebook.webp', 0.95, 0.73, S[1], 0, 'flat', 'His ledger', 'First names only. Some of them twice a week.', 'hop'],
    ],
    'BOXING GYM': [
      cut('gloves', 1.6, B[0], 0, 'back', 'A pair of gloves', 'Hung up. The man who wore them got hung up too, one way or another.', 'swing'),
      cut('gloves', 1.4, B[2], 0, 'back', 'Another pair', 'Smaller. Somebody started young.', 'swing'),
      cut('gloves', 1.6, B[6], 0, 'back', 'The house gloves', 'Sweat from forty men. None of them champions.', 'swing'),
      cut('medicine', 0.75, S[2], 0, 'stand', 'Liniment', 'The whole place smells of it.', 'tip'),
      cut('mug', 0.8, S[0], 0, 'stand', 'A water mug', 'Pink at the bottom. Somebody rinsed and spat.', 'tip'),
      [M + 'bills.webp', 0.9, 0.54, S[3], 0, 'flat', 'A bet, uncollected', 'NO BETTING, the sign says.', 'hop'],
      [K + 'clock-face.webp', 1.1, 1.1, TOP[0], TOP[1], 'wall', 'The round clock', 'Three minutes. It always sounds like less.', 'swing'],
    ],
    DARKROOM: [
      cut('medicine', 1.0, B[0], 0, 'back', 'Developer', 'Mixed strong. He likes his blacks black.', 'tip'),
      cut('medicine', 0.85, B[1], 0, 'back', 'Stop bath', 'Smells like a pickle jar.', 'tip'),
      cut('medicine', 1.0, B[2], 0, 'back', 'Fixer', 'What it fixes stays fixed.', 'tip'),
      cut('can', 1.0, B[5], 0, 'back', 'A film can', 'Unlabelled. Those are the ones worth money.', 'hop'),
      cut('can', 1.0, B[6], 0, 'back', 'A film can', 'Labelled WEDDING. It isn\'t a wedding.', 'hop'),
      [K + 'safelight.webp', 1.4, 0.88, TOP[0], TOP[1], 'wall', 'The safelight', 'Red. Everything looks guilty under it.', 'swing'],
      [M + 'print-blank.webp', 1.0, 0.72, S[1], 0, 'flat', 'A blank sheet', 'Nothing on it yet. Give it a minute.', 'hop'],
      [K + 'clip.webp', 0.36, 0.45, S[3], 0, 'stand', 'A clip', 'One short on the line.', 'tip'],
    ],
    'EVIDENCE ROOM': [
      cut('box', 1.0, B[0], 0, 'back', 'An evidence box', 'A name and a year. Not mine.', 'hop'),
      cut('box', 1.0, B[1] - 0.2, 0, 'back', 'An evidence box', 'Sealed twice. Somebody was careful.', 'hop'),
      cut('box', 1.0, B[2] - 0.4, 0, 'back', 'An evidence box', 'Lighter than it should be.', 'hop'),
      cut('box', 1.0, B[5], 0, 'back', 'An evidence box', 'Mine isn\'t here. Yet.', 'hop'),
      cut('box', 1.0, B[6] + 0.2, 0, 'back', 'An evidence box', 'No label at all. That takes rank.', 'hop'),
      [K + 'notebook.webp', 0.95, 0.73, S[1], 0, 'flat', 'The sign-out ledger', 'I sign for nothing.', 'hop'],
      cut('phone', 0.72, S[3], 0, 'stand', 'The desk telephone', 'One line, straight upstairs.', 'hop'),
      [K + 'envelope.webp', 0.5, 0.72, S[0], 0, 'stand', 'An evidence envelope', 'Opened and glued shut again. Badly.', 'tip'],
    ],
    'QUIET BOOTH': [
      cut('cup', 0.5, S[0], 0, 'stand', 'My coffee', 'Cold. I let it get that way.', 'hop'),
      cut('ashtray', 0.42, S[3], 0, 'stand', 'The ashtray', 'All mine. I count them anyway.', 'hop'),
      [K + 'matches.webp', 0.34, 0.74, S[2], 0, 'stand', 'A matchbook', 'Three matches left.', 'tip'],
      cut('bottle', 1.4, B[0], 0, 'back', 'A bottle', 'Not tonight.', 'tip'),
      cut('candle', 1.3, B[5], 0, 'back', 'A candle', 'For when the lights go. They go.', 'tip'),
    ],
  };
  // Sheet stops and story scenes (a typed sheet and a pinned print, no keeper): the same room, dressed by the print on the sheet.
  // The sheet fills the middle, so things stand at the two ends of the counter (E) and on the back bar at the far right (R).
  const E = [-3.5, -2.85, 2.55, 3.3, 3.95], R = [5.6, 6.8, 8.0];
  const SHEET_PROPS: Record<string, PropDef[]> = {
    precinct: [
      cut('phone', 0.7, E[2], 0, 'stand', 'The desk telephone', 'It rings for other people.', 'hop'),
      cut('cup', 0.45, E[4], 0, 'stand', 'Station coffee', 'Burnt at noon. It is past midnight.', 'hop'),
      cut('ashtray', 0.4, E[0], 0, 'stand', 'The desk ashtray', 'Full. Nobody here sleeps either.', 'hop'),
      cut('box', 0.95, R[0], 0, 'back', 'A box of files', 'Somebody\'s whole life, with a string round it.', 'hop'),
      cut('box', 0.95, R[1] + 0.1, 0, 'back', 'A box of files', 'Mine will be thinner.', 'hop'),
    ],
    'hotel-bar': [
      cut('bottle', 1.4, R[0], 0, 'back', 'The top shelf', 'Priced so you look at it and order the other one.', 'tip'),
      cut('bottle', 1.25, R[1], 0, 'back', 'The other one', 'The one you order.', 'tip'),
      cut('candle', 1.2, E[4], 0, 'stand', 'A candle on the bar', 'It makes everybody look ten years kinder.', 'tip'),
      cut('ashtray', 0.4, E[0], 0, 'stand', 'A crystal ashtray', 'Heavy enough to matter in court.', 'hop'),
      cut('cup', 0.45, E[2], 0, 'stand', 'Somebody\'s coffee', 'Untouched. She was waiting for a man, not a drink.', 'hop'),
    ],
    'jazz-club': [
      cut('guitar', 1.7, R[0], 0, 'back', 'A guitar on its stand', 'The player is at the bar. He always is.', 'tip'),
      cut('bottle', 1.3, R[2], 0, 'back', 'The house bottle', 'Two-drink minimum. It takes three to like the band.', 'tip'),
      cut('mug', 0.8, E[2], 0, 'stand', 'A beer', 'Warm. The set ran long.', 'tip'),
      cut('ashtray', 0.4, E[4], 0, 'stand', 'An ashtray', 'Lipstick on half of them.', 'hop'),
      cut('candle', 1.1, E[0], 0, 'stand', 'A table candle', 'Burned to a stub since the first set.', 'tip'),
    ],
    courier: [
      cut('phone', 0.7, E[2], 0, 'stand', 'The night desk telephone', 'Tips come in on it. Lies, mostly.', 'hop'),
      cut('cup', 0.45, E[4], 0, 'stand', 'Cold coffee', 'Ink in it. Nobody noticed.', 'hop'),
      cut('ashtray', 0.4, E[0], 0, 'stand', 'An ashtray', 'One for every deadline.', 'hop'),
      cut('box', 0.95, R[0], 0, 'back', 'Tomorrow\'s edition', 'Tied and waiting. My name isn\'t in it. Yet.', 'hop'),
      cut('pot', 1.15, R[1] + 0.2, 0, 'back', 'The coffee pot', 'It has outlasted four editors.', 'tip'),
    ],
    studio: [
      cut('can', 0.9, R[0], 0, 'back', 'A film can', 'Portraits. Mostly.', 'hop'),
      cut('can', 0.9, R[1], 0, 'back', 'A film can', 'No label. He remembers which.', 'hop'),
      cut('medicine', 0.8, E[2], 0, 'stand', 'Developer', 'Mixed fresh. He was working late.', 'tip'),
      cut('candle', 1.1, E[0], 0, 'stand', 'A candle', 'For when the fuses go. They go.', 'tip'),
      cut('ashtray', 0.4, E[4], 0, 'stand', 'An ashtray', 'French cigarettes. Half smoked, all of them.', 'hop'),
    ],
    waterfront: [
      cut('box', 1.0, R[0], 0, 'back', 'A crate', 'No stamp. On this pier that is a stamp.', 'hop'),
      cut('box', 1.0, R[1] + 0.1, 0, 'back', 'A crate', 'Wet through. Been here all night, like me.', 'hop'),
      cut('bottle', 1.2, E[4], 0, 'stand', 'A bottle on the bollard', 'A watchman\'s. He isn\'t watching.', 'tip'),
      cut('mug', 0.75, E[0], 0, 'stand', 'A tin mug', 'Rain in it.', 'tip'),
    ],
    blank: [
      cut('ashtray', 0.4, E[0], 0, 'stand', 'An ashtray', 'Somebody else\'s night, stubbed out.', 'hop'),
      cut('cup', 0.45, E[4], 0, 'stand', 'A cup', 'Cold.', 'hop'),
      cut('phone', 0.7, R[0], 0, 'back', 'A telephone', 'It will ring when I don\'t want it to.', 'hop'),
    ],
  };
  SHEET_PROPS.flashback = SHEET_PROPS.studio!; SHEET_PROPS.phone = SHEET_PROPS.blank!;
  const BAR = -0.15;
  function dressStop(kind: string): void {
    freeGroup(dress); things = []; lookStop(kind);
    for (const [src, w, h, x, y, where, name, line, move] of STOP_PROPS[kind] ?? SHEET_PROPS[kind] ?? []) {
      const o = cutout(tex(src), w, h);
      (o.material as THREE.MeshStandardMaterial).color.set(where === 'stand' || where === 'flat' ? 0x7c7c7c : 0xb4b4b4);   // the lamp is close: keep the paper from burning out
      if (where === 'wall') { o.position.set(x, y, -6.9); o.rotation.z = (x > 0 ? 1 : -1) * 0.03; const c = cutout(tex(K + 'clip.webp'), 0.26, 0.3); c.position.set(0, h / 2 + 0.02, 0.02); o.add(c); }
      else if (where === 'back') { o.position.set(x, BAR + h / 2, -6.9 + 0.3); o.rotation.z = (x > 0 ? -1 : 1) * 0.015; }
      else if (where === 'flat') { o.rotation.set(-Math.PI / 2, 0, (x > 0 ? -1 : 1) * 0.18); o.position.set(x, 0.03, 1.15); }
      else { o.position.set(x, h / 2 + 0.01, 0.9); o.rotation.x = -0.08; }
      dress.add(o);
      const play = move === 'hop' ? hop(o, 0.2) : move === 'tip' ? wobble(o, 'z', 0.35, 700) : move === 'spin' ? wobble(o, 'y', 1.2, 1200) : wobble(o, 'z', 0.12, 900);
      things.push({ obj: o, name, line, play });
    }
    dirty = true;
  }
  const STOP_NAMES = ['ALL NIGHT DINER', 'PAWN SHOP', 'CHAPEL', 'DOCTOR’S BACK ROOM', 'BOXING GYM', 'DARKROOM', 'EVIDENCE ROOM', 'QUIET BOOTH', 'PUB'];
  // a counter stop's own screen, or the night screen while it shows a sheet (a sheet stop or a story scene) instead of the map
  const stopScr = (): HTMLElement | null => stage.querySelector<HTMLElement>('.scr-stops') ?? (stage.querySelector('.night .n-stop') ? stage.querySelector<HTMLElement>('.night') : null);
  const stopCur = { x: 0, y: 0 };
  let stopAim: Thing | null = null;
  const sray = new THREE.Raycaster(); sray.far = 30;
  stage.addEventListener('mousemove', (ev) => {
    if (mode !== 'stop') return;
    const r = stage.getBoundingClientRect();
    stopCur.x = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1)); stopCur.y = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1));
    dirty = true;
    const el = ev.target as HTMLElement, onUi = !!el.closest('button, [data-act], [title], [data-tip]');
    let found: Thing | null = null;
    if (!onUi) {
      center.set(stopCur.x, -stopCur.y); sray.setFromCamera(center, camera);
      const objs = things.map((t) => t.obj), hit = sray.intersectObjects(objs, true)[0];
      if (hit) { let o: THREE.Object3D | null = hit.object; while (o && !objs.includes(o)) o = o.parent; found = things.find((t) => t.obj === o) ?? null; }
    }
    if (found !== stopAim) { stopAim = found; aimNote.textContent = found?.name ?? ''; }
    aimNoteAt(ev.clientX - r.left, ev.clientY - r.top, r.width / 1280);
    ui3.classList.toggle('on-thing', onUi || !!found);
    const sc = stopScr(); if (sc) sc.style.cursor = found ? 'pointer' : '';
  });
  stage.addEventListener('click', (ev) => {
    if (mode !== 'stop') return;
    ui3.classList.remove('reach'); void ui3.offsetWidth; ui3.classList.add('reach');
    if ((ev.target as HTMLElement).closest('button, [data-act]') || !stopAim) return;
    say(stopAim.line); if (stopAim.play) stopAim.play(); else wobble(stopAim.obj)();
  });

  type Mode = 'map' | 'fp' | 'stop' | 'arena' | null;
  let mode: Mode = null, last = performance.now(), started = false, lastRed = -1;
  const lastLook = new THREE.Vector3();
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
  function frame(now: number): void {
    requestAnimationFrame(frame);
    if (tintCats()) dirty = true;
    if (poseCat(sillCat, 1.0, 1.11, now)) dirty = true;
    const back = fpBack();
    const sScr = stopScr();
    const tears = !!stage.querySelector('#set > .bd-tear');
    const m: Mode = sScr ? 'stop' : stage.querySelector('.night .n-map') ? 'map' : back ? 'fp' : tears && !!stage.querySelector('#set #opps .opp, #set #opps > *') ? 'arena' : null;
    if (m !== mode) {
      const was = mode; mode = m; dirty = true;
      document.documentElement.classList.toggle('room-live', m === 'map');
      document.documentElement.classList.toggle('room-fp', m === 'fp');
      document.documentElement.classList.toggle('room-stop', m === 'stop');
      document.documentElement.classList.toggle('room-arena', m === 'arena');
      if (m === 'arena' && !arena) arena = arenaMake();
      if (arena) arena.g.visible = m === 'arena';
      for (const l of arenaLights) lightOn(l, m === 'arena');
      if (m === 'arena') { camPos.copy(ARENA.pos); camLook.copy(ARENA.look); }
      stopG.visible = m === 'stop'; lightOn(stopLamp, m === 'stop'); lightOn(stopFill, m === 'stop');
      stopLamp.shadow.autoUpdate = m === 'stop';
      if (m === 'stop') { camPos.copy(STOP_CAM.pos); camLook.set(SO.x, STOP_CAM.pos.y, 0); stopCur.x = stopCur.y = 0; stopAim = null; aimNote.textContent = ''; }
      if (m !== 'stop') { stopKind = ''; document.documentElement.classList.remove('room-sheet'); }
      board.visible = rim.visible = pinsGroup.visible = m !== 'fp';
      placeWall.visible = m === 'fp' && !tears;
      if (fpTorn) fpTorn.g.visible = m === 'fp' && tears;
      if (was === 'map' && dive) { rise = { pos: dive.to.clone(), look: dive.toLook.clone() }; dive = null; fadeTo(1, 0); requestAnimationFrame(() => fadeTo(0, 380)); }
      if (m === 'map' && rise) { riseNow = true; fadeTo(1, 0); requestAnimationFrame(() => fadeTo(0, 500)); }
      held.clear(); cur.inside = false; murmurHush();
      // if you stand there a while without walking or looking at the map, Kessler mutters what the voice told him
      window.clearTimeout(nudgeT);
      if (m === 'map' && !(didWalk && didTop)) nudgeT = window.setTimeout(() => { if (mode === 'map' && !busy() && !top) say(didWalk ? 'The long bar, he said. Lean over the map.' : 'W, A, S, D. The long bar for the map. He said it like I\'d forget.'); }, 25000);
      else if (m === 'map') teachSoon();
      if (m === 'fp') { camPos.copy(ACROSS.pos); camLook.copy(ACROSS.look); } else if (was === 'fp') { lookTableOff(); placeSrc = ''; }
    }
    // standing at the table doing nothing: the hero murmurs to themselves (ui/murmur.ts)
    if (mode === 'map') readNight(stage);
    idleTick(ui3, now, mode !== 'map' || busy() || top || !!dive || held.size > 0 || sayEl.classList.contains('on') || document.hidden);
    if (!mode) return;
    if (mode === 'fp' && tears) {
      if (!fpTorn) { fpTorn = tornWall(17.6, 6.3); fpTorn.g.position.copy(placeWall.position); scene.add(fpTorn.g); }
      if (!fpTorn.g.visible || placeWall.visible) { fpTorn.g.visible = true; placeWall.visible = false; dirty = true; }
      fpTorn.set(tornNow());
    } else if (mode === 'fp' && back && (back.src !== placeSrc || !placeWall.visible)) {
      placeSrc = back.src; placeWall.visible = true; if (fpTorn) fpTorn.g.visible = false;
      lookTable(placeSrc);
      const t = tex(placeSrc); placeMat.map = t; placeMat.needsUpdate = true; dirty = true;
    }
    if (mode === 'arena' && arena) arena.wall.set(tornNow());
    const spot = mode === 'fp' || mode === 'arena' ? 'table' : spotNow();
    const dtW = Math.min(0.1, (now - last) / 1000);
    const k = lessMotion() || spot !== 'table' ? 0 : 1;
    if (mode === 'stop' && sScr) {
      const sheetImg = sScr.classList.contains('night') ? sScr.querySelector<HTMLImageElement>('.n-stop .n-photo img') : null;
      const nm = sheetImg ? (/print-([\w-]+)\.webp/.exec(sheetImg.getAttribute('src') ?? '')?.[1] ?? 'blank') : STOP_NAMES.find((x) => en(sScr).includes(x)) ?? '';
      document.documentElement.classList.toggle('room-sheet', !!sheetImg);
      if (nm !== stopKind) { stopKind = nm; dressStop(nm); }
    }
    if (mode === 'stop') {
      const q = lessMotion() ? 0 : 1, yw = -stopCur.x * STOP_CAM.yaw * q, pt = -stopCur.y * STOP_CAM.pitch * q;
      wantPos.copy(STOP_CAM.pos); wantLook.set(STOP_CAM.pos.x - Math.sin(yw) * 10, STOP_CAM.pos.y + Math.sin(pt) * 10, STOP_CAM.pos.z - Math.cos(yw) * 10);
    }
    else if (mode === 'arena') { const q = lessMotion() ? 0 : 1; wantPos.set(ARENA.pos.x + mx * 0.5 * q, ARENA.pos.y - my * 0.15 * q, ARENA.pos.z); wantLook.set(ARENA.look.x + mx * 0.2 * q, ARENA.look.y, ARENA.look.z); }
    else if (mode === 'fp') { wantPos.set(ACROSS.pos.x + mx * 0.25 * k, ACROSS.pos.y - my * 0.12 * k, ACROSS.pos.z); wantLook.set(ACROSS.look.x + mx * 0.4 * k, ACROSS.look.y, ACROSS.look.z); }
    else if (spot === 'table' && top) { wantPos.set(BX, 13.4, 0.9); wantLook.set(BX, 0, 0.05); }
    else if (spot === 'table') { walk(dtW); wantPos.set(me.x, EYE, me.z); edgeTurn(dtW); const lp = lookPitch(), ly = lookYaw(), cp = Math.cos(lp); wantLook.set(me.x - Math.sin(ly) * cp, EYE + Math.sin(lp), me.z - Math.cos(ly) * cp); }
    else { wantPos.copy(SPOTS[spot].pos); wantLook.copy(SPOTS[spot].look); }
    if (riseNow && rise) { dive = { from: rise.pos, fromLook: rise.look, to: wantPos.clone(), toLook: wantLook.clone(), t0: now, dur: 900, up: true }; rise = null; riseNow = false; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const a = lessMotion() || !started ? 1 : 1 - Math.exp(-dt / (spot === 'table' && !top && mode === 'map' ? 0.05 : 0.16));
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
    // (only its hop along the string counts: the endless CSS idle bob used to keep the whole room redrawing, shadows
    // and all, every frame while you sat at the map; Dec 18)
    if (hatLink && hatLink.el.getAnimations().some((x) => x.playState === 'running' && !(x instanceof CSSAnimation))) {
      const m = /(-?[\d.]+)px\s+(-?[\d.]+)px/.exec(getComputedStyle(hatLink.el).translate || '');
      const hx = hatLink.x + (m ? +m[1]! / PX : 0), hz = hatLink.z + (m ? +m[2]! / PX : 0);
      if (hx !== hatLink.mesh.position.x || hz !== hatLink.mesh.position.z) { hatLink.mesh.position.x = hx; hatLink.mesh.position.z = hz; moved = true; }
    }
    if (import.meta.env.DEV) { const pin = (window as unknown as { __roomPin?: { pos: number[]; look: number[] } }).__roomPin; if (pin) { camPos.fromArray(pin.pos); camLook.fromArray(pin.look); } } // test shots
    if (camPos.distanceToSquared(camera.position) > 1e-7 || camLook.distanceToSquared(lastLook) > 1e-7) moved = true;
    camera.position.copy(camPos); camera.lookAt(camLook); lastLook.copy(camLook);
    if (mode === 'stop' && sScr) {
      // the counter screen is painted on the view: turn it exactly as the camera turned
      const dx = camLook.x - camPos.x, dy = camLook.y - camPos.y, dz = camLook.z - camPos.z;
      const yw = Math.atan2(-dx, -dz), pt = Math.atan2(dy, Math.hypot(dx, dz));
      const tf = `perspective(${FOCAL}px) translateZ(${FOCAL}px) rotateX(${(pt * STOP_SIGN).toFixed(5)}rad) rotateY(${(-yw * STOP_SIGN).toFixed(5)}rad) translateZ(${-FOCAL}px)`;
      if (sScr.style.transform !== tf) { sScr.style.transformOrigin = '640px 360px'; sScr.style.transform = tf; }
    }
    const vis = spot === 'table' && (top || mode === 'fp') ? '' : 'hidden';
    aimAt();
    if (awayWas !== (spot !== 'table')) { awayWas = spot !== 'table'; document.documentElement.classList.toggle('room-away', awayWas); }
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
    { const sd = mode === 'map' ? stage.querySelector<HTMLElement>('.night')?.dataset.side ?? '' : sideWas;
      if (sd !== sideWas) { sideWas = sd; sideNote.visible = sd === 'open' || sd === 'clue'; sideClue.visible = sideStr.visible = sd === 'clue'; dirty = true; } }
    { const on = mode === 'map' && !!doorNoteBtn(); if (on !== doorNote.visible) { doorNote.visible = on; dirty = true; } }
    if (slipStep()) dirty = true;
    if (lifeStep()) dirty = true;
    if (grabStep(now)) moved = true;
    // rain on the window and a shadow passing the blinds need a redraw, but not new shadows (they cost the most)
    let light = weatherStep(now);
    if (blindsStep(now)) light = true;
    if (mode === 'map') { photoStep(); radioStep(); dressStep(); }
    if (mirrorStep()) light = true;   // the shaving mirror: a new texture, no new shadows
    // the blessing: the telephone rings (it shakes, and he says so) until he picks it up or leaves the office
    if (mode === 'map' && document.documentElement.classList.contains('boon-wait') && now > ringAt) {
      ringAt = now + 5200; sfx('phone', { vol: 0.8 }); anim(900, (k) => { phone.rotation.z = Math.sin(k * Math.PI * 14) * 0.07 * (1 - k * 0.4); });
      if (!ringSaid) { ringSaid = true; say('He left three tips on the table. I can take one. Or pick up the telephone behind me.'); }
    } else if (!document.documentElement.classList.contains('boon-wait')) ringSaid = false;
    const walked = tableCatStep(now);
    const soft = (mode === 'map' && catStep(now)) || walked || light;   // the cat needs a redraw but not new shadows
    for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]!, k = Math.min(1, (now - tw.t0) / tw.dur); tw.fn(k); moved = true; if (k >= 1) tweens.splice(i, 1); }
    // the door stands ajar while the pause notebook is open
    const ajar = spot === 'door' ? 1 : 0;
    if (ajar !== doorWas) { doorWas = ajar; sfx('door', { rate: ajar ? 1 : 1.15, vol: ajar ? 1 : 0.7 }); } // the door creaks open, and shut
    if (Math.abs(ajar - doorOpen) > 0.002) { doorOpen += (ajar - doorOpen) * 0.12; door.position.z = DZ - doorOpen * 0.9; door.position.x = WR - 0.08 - doorOpen * 0.9; door.rotation.y = doorOpen * 0.7; moved = true; }
    if (!moved && !dirty && !soft && r === lastRed && !dive) return;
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

/** The real paper scans for the desk's cash tag and button tabs (paper-kit.css); paths named in full for the build's inliner. */
const PAPER_KIT: Record<'tab' | 'tag', HTMLImageElement> = (() => {
  const load = (src: string): HTMLImageElement => { const im = new Image(); im.src = src; return im; };
  return { tab: load('game/paper/tab.webp'), tag: load('game/paper/cash-tag.webp') };
})();

/** Draw `im` 9-slice into a w x h canvas: src slices [top, right, bottom, left] kept at dst sizes, the rest stretched. */
function nine(g: CanvasRenderingContext2D, im: HTMLImageElement, [st, sr, sb, sl]: number[], [dt, dr, db, dl]: number[], w: number, h: number): void {
  const W = im.naturalWidth, H = im.naturalHeight;
  const sx = [0, sl!, W - sr!, W], sy = [0, st!, H - sb!, H], dx = [0, dl!, w - dr!, w], dy = [0, dt!, h - db!, h];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const sw = sx[i + 1]! - sx[i]!, sh = sy[j + 1]! - sy[j]!, ww = dx[i + 1]! - dx[i]!, hh = dy[j + 1]! - dy[j]!;
    if (sw > 0 && sh > 0 && ww > 0 && hh > 0) g.drawImage(im, sx[i]!, sy[j]!, sw, sh, dx[i]!, dy[j]!, ww, hh);
  }
}
