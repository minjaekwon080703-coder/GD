// Music and sound (darkroom/docs/Sound.md). The files are in art/audio/ (served as audio/...);
// where each one came from, and its license, is in art/audio/CREDITS.md.
//
// How it works:
//  - Nothing plays until the first click or key press (browsers block sound before that).
//  - The screen says where we are with setScene() after every draw. The music, the rain, the
//    clock's tick and the phone-line hiss follow it on their own, fading in and out.
//  - Short sounds (a stamp, a card, the lighter) are played by name with sfx().
//  - The settings form's MUSIC row (music and rain) and SOUND row (effects), 0 to 4, set two volume knobs. The lowest box is off.

export type Track = Packed;
/** Every track travels inside a pack file (art/audio/music/pack-*.mp3), to keep the game's file count low. */
export type Packed =
  | 'docks' | 'street' | 'grill' | 'club' | 'pub' | 'radio'      // the score: whole tracks, not trimmed (tools/audio/pack_score.py)
  | 'ray' | 'nora' | 'john' | 'pruitt'                         // each playable's night map (Kessler keeps 'docks')
  | 'moreau' | 'dewey' | 'vivian' | 'whitcomb' | 'deacon'      // each suspect's interrogation (the nobodies keep 'grill')
  | 'choirboy' | 'coyle' | 'shaw' | 'final'                    // the mini bosses and the final fight
  | 'chapel' | 'hotel' | 'pawnradio' | 'endrain' | 'sun'       // places that were silent, and the endings
  | 'lanedocks' | 'lanedowntown' | 'lanehills' | 'lanemarket'   // Dec 18: each street lane's own fight theme
  | 'nobody' | 'killer';                                        // the random nobody's sit-down, the killer's tail
export type Rain = 'out' | 'in' | 'off' | 'pour';
export interface Scene {
  /** The score or the place's own music, or none. */
  music: Track | null;
  rain: Rain;
  /** The night's clock in minutes after 10:00 pm: the rain eases toward 5:00. */
  clock: number;
  /** The wall clock ticking (fights and interrogations). */
  tick: boolean;
  /** The voice's phone line. */
  hiss: boolean;
}
export type Sfx = 'stamp' | 'tear' | 'draw' | 'slide' | 'pin' | 'string' | 'lighter' | 'burn' | 'bell' | 'reel' | 'phone' | 'type' | 'steps' | 'door';

/** Where each packed track sits in its pack, in seconds (made by game/tools/audio/pack.py and pack_score.py, which print this table).
 *  It plays from start to end and then jumps back to start; pack.py's tracks end on a 4 s fade, so the jump is soft. */
const PACKED: Record<Packed, { pack: string; start: number; end: number }> = {
  docks: { pack: 'score', start: 0.00, end: 174.05 },  // the sparse score: title and night map
  street: { pack: 'score', start: 175.05, end: 334.35 }, // street fights
  grill: { pack: 'score', start: 335.35, end: 496.89 },  // interrogations: a lone walking bass under the clock
  club: { pack: 'score', start: 497.89, end: 724.87 },   // the jazz club's band
  pub: { pack: 'score', start: 725.87, end: 934.86 },    // the pub piano
  radio: { pack: 'score', start: 935.86, end: 1154.01 }, // the diner's radio (played through a small speaker)
  ray: { pack: 'heroes', start: 0.00, end: 150.00 },
  nora: { pack: 'heroes', start: 151.00, end: 301.00 },
  john: { pack: 'heroes', start: 302.00, end: 452.00 },
  pruitt: { pack: 'heroes', start: 453.00, end: 603.00 },
  moreau: { pack: 'suspects', start: 0.00, end: 150.00 },
  dewey: { pack: 'suspects', start: 151.00, end: 301.00 },
  vivian: { pack: 'suspects', start: 302.00, end: 452.00 },
  whitcomb: { pack: 'suspects', start: 453.00, end: 603.00 },
  deacon: { pack: 'suspects', start: 604.00, end: 754.00 },
  choirboy: { pack: 'bosses', start: 0.00, end: 150.00 },
  coyle: { pack: 'bosses', start: 151.00, end: 301.00 },
  shaw: { pack: 'bosses', start: 302.00, end: 452.00 },
  final: { pack: 'bosses', start: 453.00, end: 603.00 },
  chapel: { pack: 'places', start: 0.00, end: 150.00 },
  hotel: { pack: 'places', start: 151.00, end: 301.00 },
  pawnradio: { pack: 'places', start: 302.00, end: 452.00 },
  endrain: { pack: 'places', start: 453.00, end: 603.00 },
  sun: { pack: 'places', start: 604.00, end: 695.17 },
  lanedocks: { pack: 'lanes', start: 0.00, end: 150.00 },
  lanedowntown: { pack: 'lanes', start: 151.00, end: 286.05 },
  lanehills: { pack: 'lanes', start: 287.00, end: 437.00 },
  lanemarket: { pack: 'lanes', start: 438.00, end: 531.54 },
  nobody: { pack: 'lanes', start: 532.48, end: 682.48 },
  killer: { pack: 'lanes', start: 683.48, end: 833.48 },
};
/** Each track's level in the mix, before the MUSIC knob. The places' own music sits a little under the score. */
const TRACK_GAIN: Record<Track, number> = {
  docks: 0.8, street: 0.75, grill: 0.85, club: 0.6, pub: 0.6, radio: 0.75,
  ray: 0.8, nora: 0.8, john: 0.8, pruitt: 0.8,
  moreau: 0.85, dewey: 0.85, vivian: 0.85, whitcomb: 0.85, deacon: 0.85,
  choirboy: 0.8, coyle: 0.75, shaw: 0.75, final: 0.85,
  chapel: 0.6, hotel: 0.6, pawnradio: 0.75, endrain: 0.8, sun: 0.8,
  lanedocks: 0.85, lanedowntown: 0.75, lanehills: 0.85, lanemarket: 0.8, nobody: 0.85, killer: 0.75,
};
/** Played through a small radio's speaker. */
const RADIO: ReadonlySet<Track> = new Set<Track>(['radio', 'pawnradio']);
const srcOf = (t: Track): string => `audio/music/pack-${PACKED[t].pack}.mp3`;
const SFX_GAIN: Record<Sfx, number> = {
  stamp: 0.7, tear: 0.35, draw: 0.35, slide: 0.4, pin: 0.45, string: 0.3, lighter: 0.6, burn: 0.55,
  bell: 0.45, reel: 0.7, phone: 0.55, type: 0.22, steps: 0.32, door: 0.45,
};
const LOOPS = ['rain', 'downpour', 'tick', 'hiss'] as const;
type Loop = (typeof LOOPS)[number];
/** Every sound and loop travels in one file, art/audio/sfx/pack-sfx.mp3 (made by game/tools/audio/pack_sfx.py, which prints
 *  this table): [start, length] in samples at 44.1 kHz. Each is cut back out as its own buffer, so it plays as before. */
const SFX_AT: Record<Sfx | Loop, [number, number]> = {
  bell: [13231, 347763],
  burn: [372019, 158760],
  door: [541804, 42326],
  downpour: [595155, 1764000],
  draw: [2370180, 31311],
  hiss: [2412516, 441000],
  lighter: [2864541, 21728],
  phone: [2897294, 138915],
  pin: [3047234, 22050],
  rain: [3080309, 2116800],
  reel: [5208134, 441000],
  slide: [5660159, 59535],
  stamp: [5730719, 22932],
  steps: [5764676, 88201],
  string: [5863902, 17199],
  tear: [5892126, 29999],
  tick: [5933150, 174826],
  type: [6119001, 44100],
};
/** The pack's sync click sits here; a decoder may add a few ms of silence before it, which is measured and skipped. */
const SFX_MARK = 2205;
const SFX_PACK = 'audio/sfx/pack-sfx.mp3';
/** The rain and the downpour ride with the music (MUSIC row): the rain's level is the mix the player chose by ear,
 *  music at full and the rain well under it. The tick and the hiss are effects (SOUND row). */
const LOOP_GAIN: Record<Loop, number> = { rain: 0.066, downpour: 0.12, tick: 0.16, hiss: 0.35 }; // the tick was 0.45: too loud (the person, Dec 18)
/** A level box (0 to 4) as a volume. Squared, so each box sounds like an even step. */
const LEVEL = [0, 0.12, 0.3, 0.58, 1];
const FADE = 1.2;

let ctx: AudioContext | null = null;
let master: GainNode, musicBus: GainNode, sfxBus: GainNode, rainFilter: BiquadFilterNode;
let levels = { music: 3, sound: 4 };
let scene: Scene = { music: null, rain: 'off', clock: 0, tick: false, hiss: false };
const buffers = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<AudioBuffer | null>>();
const loops = new Map<Loop, { src: AudioBufferSourceNode | null; gain: GainNode }>();
const tracks = new Map<Track, { el: HTMLAudioElement; gain: GainNode }>();
let playing: Track | null = null;

let tickOn = true;
/** The settings form's CLOCK TICK row (the person, Dec 18): the wall clock's tick can be switched off on its own. */
export function setTick(on: boolean): void { tickOn = on; apply(); }
/** Set the two knobs (the settings form's rows, 0 to 4). */
export function setLevels(music: number, sound: number): void {
  levels = { music, sound };
  if (!ctx) return;
  const t = ctx.currentTime;
  musicBus.gain.setTargetAtTime(LEVEL[music] ?? 0, t, 0.05);
  sfxBus.gain.setTargetAtTime(LEVEL[sound] ?? 0, t, 0.05);
  apply();
}

/** Call on the first click or key press. Safe to call again. */
export function unlock(): void {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  // effects can be loud now: a gentle limiter keeps several at once from clipping
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -6; limit.knee.value = 6; limit.ratio.value = 8; limit.attack.value = 0.003; limit.release.value = 0.2;
  master.connect(limit); limit.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  // Indoors the rain is heard through the walls: only its low rumble gets in.
  rainFilter = ctx.createBiquadFilter(); rainFilter.type = 'lowpass'; rainFilter.frequency.value = 20000; rainFilter.connect(musicBus);
  setLevels(levels.music, levels.sound);
  void load(SFX_PACK);
  apply();
}

function load(url: string): Promise<AudioBuffer | null> {
  const have = buffers.get(url);
  if (have) return Promise.resolve(have);
  let p = loading.get(url);
  if (!p) {
    p = fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(url))))
      .then((data) => ctx!.decodeAudioData(data))
      .then((b) => { buffers.set(url, b); return b; })
      .catch(() => null); // a missing file is silence, never an error on screen
    loading.set(url, p);
  }
  return p;
}

/** Samples of silence the decoder put before the pack's start (-1 until measured). */
let sfxShift = -1;
/** One sound cut out of the pack (made once, then kept). */
function sound(name: Sfx | Loop): Promise<AudioBuffer | null> {
  const have = buffers.get(name);
  if (have) return Promise.resolve(have);
  return load(SFX_PACK).then((pack) => {
    if (!pack) return null;
    let b = buffers.get(name);
    if (b) return b;
    const k = pack.sampleRate / 44100, data = pack.getChannelData(0);
    if (sfxShift < 0) {
      // find the sync click near where it was written
      let at = 0, peak = 0;
      for (let i = 0, n = Math.min(data.length, Math.round(SFX_MARK * k * 3)); i < n; i++) { const a = Math.abs(data[i]!); if (a > peak) { peak = a; at = i; } }
      sfxShift = Math.max(0, at - Math.round(SFX_MARK * k));
    }
    const [from, len] = SFX_AT[name], a = sfxShift + Math.round(from * k), n = Math.round(len * k);
    b = ctx!.createBuffer(pack.numberOfChannels, n, pack.sampleRate);
    for (let ch = 0; ch < pack.numberOfChannels; ch++) b.getChannelData(ch).set(pack.getChannelData(ch).subarray(a, a + n));
    buffers.set(name, b);
    return b;
  });
}

/** Where we are now. Cheap to call after every draw: nothing changes unless the scene does. */
export function setScene(next: Scene): void {
  const same = next.music === scene.music && next.rain === scene.rain && next.tick === scene.tick && next.hiss === scene.hiss &&
    Math.floor(next.clock / 10) === Math.floor(scene.clock / 10);
  scene = next;
  if (!same) apply();
}

function apply(): void {
  if (!ctx) return;
  const t = ctx.currentTime, s = scene;
  // the music
  const want = (LEVEL[levels.music] ?? 0) > 0 ? s.music : null;
  if (want !== playing) {
    if (playing) fadeOut(playing);
    if (want) fadeIn(want);
    playing = want;
  }
  // the rain: all night, easing from 3:00 toward 5:00 (when it is a third of what it was)
  const ease = s.clock <= 300 ? 1 : Math.max(0.35, 1 - ((s.clock - 300) / 120) * 0.65);
  rainFilter.frequency.setTargetAtTime(s.rain === 'in' ? 650 : 20000, t, 0.3);
  loop('rain', s.rain === 'out' || s.rain === 'in' ? (s.rain === 'in' ? 1.3 : 1) * ease : 0, rainFilter);
  loop('downpour', s.rain === 'pour' ? 1 : 0, musicBus);
  loop('tick', s.tick && tickOn ? 1 : 0, sfxBus);
  loop('hiss', s.hiss ? 1 : 0, sfxBus);
}

function fadeIn(name: Track): void {
  let tr = tracks.get(name);
  if (!tr) {
    const el = new Audio(srcOf(name));
    el.preload = 'auto';
    {
      // loop inside its stretch of the pack
      const { start, end } = PACKED[name];
      const wrap = (): void => { if (el.currentTime >= end || el.currentTime < start - 0.5) el.currentTime = start; };
      el.addEventListener('loadedmetadata', () => { el.currentTime = start; });
      el.addEventListener('timeupdate', wrap);
      el.addEventListener('ended', () => { el.currentTime = start; void el.play().catch(() => undefined); });
      window.setInterval(() => { if (!el.paused) wrap(); }, 100);
    }
    const gain = ctx!.createGain(); gain.gain.value = 0;
    let node: AudioNode = ctx!.createMediaElementSource(el);
    if (RADIO.has(name)) {
      // a small radio across the room: no deep bass, no top
      const lo = ctx!.createBiquadFilter(); lo.type = 'highpass'; lo.frequency.value = 380;
      const hi = ctx!.createBiquadFilter(); hi.type = 'lowpass'; hi.frequency.value = 3200;
      node.connect(lo); lo.connect(hi); node = hi;
    }
    node.connect(gain); gain.connect(musicBus);
    tr = { el, gain };
    tracks.set(name, tr);
  }
  const t = ctx!.currentTime;
  tr.gain.gain.cancelScheduledValues(t);
  tr.gain.gain.setValueAtTime(tr.gain.gain.value, t);
  tr.gain.gain.linearRampToValueAtTime(TRACK_GAIN[name], t + FADE);
  void tr.el.play().catch(() => { /* blocked until a click: the next scene change tries again */ playing = null; });
}
function fadeOut(name: Track): void {
  const tr = tracks.get(name);
  if (!tr) return;
  const t = ctx!.currentTime;
  tr.gain.gain.cancelScheduledValues(t);
  tr.gain.gain.setValueAtTime(tr.gain.gain.value, t);
  tr.gain.gain.linearRampToValueAtTime(0, t + FADE);
  const el = tr.el;
  window.setTimeout(() => { if (playing !== name) el.pause(); }, FADE * 1000 + 100);
}

/** A loop's volume: 0 stops it (after a fade). */
function loop(name: Loop, vol: number, out: AudioNode): void {
  let l = loops.get(name);
  if (!l) {
    if (vol <= 0) return;
    const gain = ctx!.createGain(); gain.gain.value = 0; gain.connect(out);
    l = { src: null, gain };
    loops.set(name, l);
  }
  const t = ctx!.currentTime, target = vol * LOOP_GAIN[name];
  l.gain.gain.setTargetAtTime(target, t, vol > 0 ? 0.6 : 0.25);
  if (vol > 0 && !l.src) {
    const ll = l;
    const src = ctx!.createBufferSource();
    ll.src = src;
    void sound(name).then((b) => {
      if (!b || ll.src !== src) return;
      src.buffer = b; src.loop = true; src.connect(ll.gain);
      src.start(0, name === 'rain' || name === 'downpour' ? Math.random() * b.duration : 0);
    });
  } else if (vol <= 0 && l.src) {
    const src = l.src;
    l.src = null;
    window.setTimeout(() => { try { src.stop(); } catch { /* never started */ } }, 1500);
  }
}

/** Every sound cuts out at once (6:00). */
export function silence(): void {
  scene = { music: null, rain: 'off', clock: scene.clock, tick: false, hiss: false };
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const tr of tracks.values()) { tr.gain.gain.cancelScheduledValues(t); tr.gain.gain.setValueAtTime(0, t); tr.el.pause(); }
  playing = null;
  for (const l of loops.values()) { l.gain.gain.cancelScheduledValues(t); l.gain.gain.setValueAtTime(0, t); if (l.src) { try { l.src.stop(); } catch { /* fine */ } l.src = null; } }
  for (const s of oneShots) { try { s.stop(); } catch { /* fine */ } }
  oneShots.clear();
  hush++;
}

const oneShots = new Set<AudioBufferSourceNode>();
/** Cut every short sound still ringing or waiting to start (a cut scene skipped or closed); music and loops play on. */
export function stopSfx(): void {
  for (const s of oneShots) { try { s.stop(); } catch { /* fine */ } }
  oneShots.clear();
  hush++;
}
/** Goes up at each silence(), so a sound still loading from before it never plays after it. */
let hush = 0;
export interface SfxOpts {
  /** Seconds from now. */
  at?: number;
  /** Playback speed (also the pitch). */
  rate?: number;
  /** Times the sound's own level. */
  vol?: number;
  /** Played backwards: an echo's sound, like the photo negative. */
  reverse?: boolean;
  /** Muffled, as if far off (the tower clock). */
  far?: boolean;
  /** Start this far into the file, and play only this long (seconds). */
  from?: number; len?: number;
  /** Speed up from rate to this by the end (the rewinding reel). */
  rateTo?: number;
}
/** Play a short sound by name. Silent before the first click, or with the SOUND row at its lowest box. */
export function sfx(name: Sfx, o: SfxOpts = {}): void {
  if (!ctx || !(LEVEL[levels.sound] ?? 0)) return;
  const boost = 1.8; // effects sit well forward of the music
  const c = ctx, when = c.currentTime + (o.at ?? 0), quiet = hush;
  void sound(name).then((b) => {
    if (!b || quiet !== hush) return;
    const src = c.createBufferSource();
    src.buffer = o.reverse ? reversed(b) : b;
    const rate = o.rate ?? 1;
    src.playbackRate.setValueAtTime(rate, Math.max(when, c.currentTime));
    if (o.rateTo) src.playbackRate.linearRampToValueAtTime(o.rateTo, Math.max(when, c.currentTime) + (o.len ?? b.duration) / ((rate + o.rateTo) / 2));
    const g = c.createGain(); g.gain.value = SFX_GAIN[name] * boost * (o.vol ?? 1);
    let node: AudioNode = src;
    if (o.far) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; src.connect(f); node = f; }
    node.connect(g); g.connect(sfxBus);
    oneShots.add(src);
    src.onended = () => oneShots.delete(src);
    if (o.len !== undefined) src.start(Math.max(when, c.currentTime), o.from ?? 0, o.len);
    else src.start(Math.max(when, c.currentTime), o.from ?? 0);
  });
}
const backwards = new WeakMap<AudioBuffer, AudioBuffer>();
function reversed(b: AudioBuffer): AudioBuffer {
  let r = backwards.get(b);
  if (!r) {
    r = ctx!.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
    for (let ch = 0; ch < b.numberOfChannels; ch++) r.getChannelData(ch).set(b.getChannelData(ch).slice().reverse());
    backwards.set(b, r);
  }
  return r;
}

/** One key of the typewriter (the file holds four keys, a quarter second apart). pitch: each speaker's own. */
/** A soft, wordless mumble under a murmur (synthesised: a low buzz through two wandering vowel filters, in syllables).
 *  chars: the line's length; voice: how low. On the SOUND knob, well under everything else. */
export function mumble(chars: number, voice: 'deep' | 'mid' | 'high' = 'mid'): void {
  if (!ctx || !(LEVEL[levels.sound] ?? 0)) return;
  const c = ctx, t0 = c.currentTime + 0.05, len = Math.min(2.6, 0.5 + chars * 0.035);
  const f0 = voice === 'deep' ? 88 : voice === 'high' ? 178 : 108;
  const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.setValueAtTime(f0, t0);
  osc.frequency.linearRampToValueAtTime(f0 * 0.86, t0 + len);           // a falling, tired line
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300;
  const out = c.createGain(); out.gain.value = 0;
  const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter();
  for (const f of [f1, f2]) { f.type = 'bandpass'; f.Q.value = 6; osc.connect(f); f.connect(lp); }
  lp.connect(out); out.connect(sfxBus);
  // syllables: the level opens and closes, and the vowel moves, every 110-200 ms
  let t = t0;
  while (t < t0 + len) {
    const syl = 0.11 + Math.random() * 0.09, peak = 0.05 + Math.random() * 0.035;
    out.gain.setTargetAtTime(peak, t, 0.02); out.gain.setTargetAtTime(0.004, t + syl * 0.7, 0.03);
    f1.frequency.setTargetAtTime(300 + Math.random() * 450, t, 0.03);
    f2.frequency.setTargetAtTime(900 + Math.random() * 1100, t, 0.03);
    t += syl + (Math.random() < 0.18 ? 0.12 : 0);                     // now and then a small pause between words
  }
  out.gain.setTargetAtTime(0, t0 + len, 0.05);
  osc.start(t0); osc.stop(t0 + len + 0.4);
}

export function typeKey(pitch = 1): void {
  sfx('type', { from: Math.floor(Math.random() * 4) * 0.25, len: 0.13, rate: pitch * (0.94 + Math.random() * 0.12) });
}
/** One footstep on the office floorboards (the file holds four steps, half a second apart). */
export function footstep(): void {
  sfx('steps', { from: Math.floor(Math.random() * 4) * 0.5, len: 0.42, rate: 0.92 + Math.random() * 0.16, vol: 0.8 + Math.random() * 0.3 });
}
/** The tower clock strikes the hour (1 to 12 strokes), far off across the city. */
export function strike(hour: number): void {
  for (let i = 0; i < hour; i++) sfx('bell', { at: i * 1.7, far: true, vol: 0.8 });
}

/** What is playing, for tests and the dev menu. */
export function state(): { on: boolean; music: Track | null; loops: Loop[]; levels: { music: number; sound: number } } {
  return { on: ctx?.state === 'running', music: playing, loops: [...loops].filter(([, l]) => l.src).map(([k]) => k), levels: { ...levels } };
}
