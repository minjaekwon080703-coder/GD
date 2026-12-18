// The Flashback as a cut scene (the person, Dec 11: "the flashback is too weak. make it a cut scene").
// Look.md's Flashback scene: everything is printed on bone paper because it's the past; the narration
// typed under the picture is his cover story, and the picture shows a little more than he admits.
// Story.md, section 7, gives the seven beats of the forgery night; the night's rules allow three relives
// (+1 max Nerve each, up to the cap), so Kessler's three relives play beats 1-2, 3-5 and 6-7. The torn hole
// in beat 3 fills in beat 7. The other heroes relive their own night (one scene each, its last line
// changing with each relive).
//
// A letterboxed print pans slowly; cut-outs lie on it; a film strip at the foot shows where you are.
// Click or Enter for the next shot (the projector flickers between them), Escape skips. Only draws.
import * as audio from './audio';
import { FINAL_ART } from './backdrops';
import { finishAll, typeNew, typing } from './typer';
import { esc } from './util';

const B = (id: string): string => `blobs/${id}.webp`;
// the hill street print (the forged photo) used behind the final fight
const HILL = FINAL_ART()[0];
// the Flashback's own prints (Wikimedia Commons, PD / CC BY / CC BY-SA, see art/game/flashback/SOURCES.md)
// (written out in full so the build can inline them)
const TABLE = 'game/flashback/table.webp';
const STREET = 'game/flashback/courier.webp';
const STUDIO_FB = 'game/flashback/studio.webp';
const COURT = 'game/flashback/court.webp';
const BACKROOM = 'game/flashback/backroom.webp';
const POLICE = 'game/flashback/police.webp';
const VISIT = 'game/flashback/visit.webp';
const MORGUE = 'game/flashback/morgue.webp';
const BENCH = 'game/flashback/bench.webp';
// cut-outs (real photos, cut out)
const LAMP = 'game/back/streetlamp.webp', MAN = 'game/kit/silhouette.webp', HAT = 'game/kessler/hat.webp', HAND = 'game/kessler/handOpen.webp';
const PHONE = 'game/props/phone.webp', BOTTLE = 'game/props/bottle.webp', CUP = 'game/props/cup.webp', ENVELOPE = 'game/kit/envelope.webp', MATCHES = 'game/kit/matches.webp';
const ENLARGER = 'game/props/enlarger.webp', TRAY = 'game/props/tray.webp', CLOCK = 'game/kit/clock-face.webp', SAFE = 'game/kit/safelight.webp', NOTEBOOK = 'game/kit/notebook.webp';
const WATCH = B('cdd0ccc8a4830a15941ea2795dab60a7'), ASHTRAY = 'game/props/ashtray.webp', CANDLE = 'game/props/candle.webp', CHAIR = 'game/props/chair.webp';

/** A cut-out on the print: picture, where (CSS, in % of the frame), and an optional motion class. */
type Bit = [src: string, css: string, move?: string];
interface Shot { place: string; bg: string; pan?: 'l' | 'r' | 'in' | 'out'; pos?: string; bits: Bit[]; line: string; hole?: boolean; filled?: boolean; flash?: boolean }
interface Scene { beats: number[]; shots: Shot[] }

// ---------- Kessler: the forgery night, seven beats in three relives ----------
const KESSLER: Scene[] = [
  { beats: [1, 2], shots: [
    { place: 'THE LARKS’ TABLE', bg: TABLE, pan: 'in', pos: '40% 60%', bits: [[BOTTLE, 'left:61%;top:30%;width:5%;rotate:-38deg', 'pour'], [CUP, 'left:34%;top:64%;width:11%'], [CUP, 'left:58%;top:66%;width:10%;scale:-1 1']],
      line: 'Dinner at the Larks’. Old friends. Vivian poured. Edmund talked shop, and I let him.' },
    { place: 'THE LARKS’ TABLE', bg: TABLE, pan: 'in', pos: '45% 70%', bits: [[HAND, 'left:24%;top:46%;width:22%;rotate:-12deg', 'slide'], [ENVELOPE, 'left:40%;top:60%;width:12%;rotate:6deg', 'slide'], [CUP, 'left:62%;top:64%;width:10%']],
      line: 'Nothing was said that mattered. Shop talk. A name came up, I think. The Deacon’s.' },
    { place: 'ACROSS FROM THE COURIER', bg: STREET, pan: 'r', pos: '30% 40%', bits: [[MAN, 'left:58%;top:8%;width:4%;opacity:.8;filter:brightness(1.8)', 'sway'], [PHONE, 'left:14%;top:44%;width:18%;rotate:-10deg'], [HAND, 'left:8%;top:52%;width:24%;rotate:14deg']],
      line: 'Later I waited across the street from the Courier for a cab. It was raining. I wasn’t calling anybody.' },
    { place: 'ACROSS FROM THE COURIER', bg: STREET, pan: 'l', pos: '60% 50%', bits: [[MAN, 'left:44%;top:30%;width:8%', 'walk'], [PHONE, 'left:10%;top:48%;width:16%;rotate:4deg']],
      line: 'Edmund came out of the building at a quarter past two. A cab came. I think a cab came.' },
  ] },
  { beats: [3, 4, 5], shots: [
    { place: 'THE HILL STREET', bg: HILL, pan: 'in', pos: '50% 40%', hole: true, bits: [[LAMP, 'left:44%;top:-6%;width:11%'], [MAN, 'left:38%;top:30%;width:9%'], [MAN, 'left:86%;top:42%;width:5%;opacity:.7']],
      line: 'The hill street. One lamp. Abrams was under it with Edmund. I’ve seen the picture a hundred times.' },
    { place: 'THE HILL STREET', bg: HILL, pan: 'out', pos: '70% 40%', hole: true, flash: true, bits: [[LAMP, 'left:44%;top:-6%;width:11%'], [MAN, 'left:86%;top:42%;width:5%;opacity:.7', 'flinch']],
      line: 'A flashbulb across the street. Then a shot. I wasn’t there for it. Nobody was there for it.' },
    { place: 'THE SAME STREET, MINUTES LATER', bg: HILL, pan: 'r', pos: '80% 50%', bits: [[MAN, 'left:30%;top:34%;width:8%', 'sway'], [HAND, 'left:52%;top:44%;width:20%;rotate:-6deg;scale:-1 1'], [ENVELOPE, 'left:44%;top:50%;width:9%;rotate:-14deg', 'slide']],
      line: 'Routine. Evidence gets taken. Somebody handed me a camera, and I signed for it.' },
    { place: 'THE DEACON’S BACK ROOM', bg: BACKROOM, pan: 'in', pos: '50% 60%', bits: [[ENVELOPE, 'left:36%;top:56%;width:12%;rotate:8deg', 'slide'], [HAND, 'left:18%;top:52%;width:20%;rotate:-14deg'], [ASHTRAY, 'left:66%;top:62%;width:12%']],
      line: 'A loose end, tidied. The roll went in the stove. I watched it go.' },
  ] },
  { beats: [6, 7], shots: [
    { place: 'MOREAU’S STUDIO', bg: STUDIO_FB, pan: 'in', pos: '50% 50%', bits: [[ENLARGER, 'left:62%;top:0;width:18%'], [TRAY, 'left:30%;top:62%;width:26%'], [SAFE, 'left:12%;top:8%;width:14%', 'glow']],
      line: 'Moreau’s studio. He did the work. I don’t touch a thing. I never had the patience for it.' },
    { place: 'MOREAU’S STUDIO', bg: STUDIO_FB, pan: 'in', pos: '30% 60%', bits: [[WATCH, 'left:40%;top:30%;width:16%', 'set'], [HAND, 'left:52%;top:40%;width:22%;rotate:-20deg']],
      line: 'Somebody set a watch to quarter past three, to stamp the print by. Somebody.' },
    { place: 'MOREAU’S STUDIO', bg: STUDIO_FB, pan: 'l', pos: '60% 60%', bits: [[MATCHES, 'left:42%;top:40%;width:7%;rotate:12deg', 'pocket'], [HAND, 'left:36%;top:44%;width:22%;rotate:8deg', 'pocket']],
      line: 'I left the way I came in. Empty-handed.' },
    { place: 'THE WITNESS BOX', bg: COURT, pan: 'in', pos: '50% 40%', bits: [[HAND, 'left:40%;top:20%;width:20%;rotate:-4deg'], [NOTEBOOK, 'left:30%;top:58%;width:14%;rotate:-6deg']],
      line: 'I swore to the photograph. It’s what I saw. Vivian thanked me on the courthouse steps, in front of everybody.' },
    { place: 'THE HILL STREET', bg: HILL, pan: 'in', pos: '50% 40%', hole: true, filled: true, bits: [[LAMP, 'left:44%;top:-6%;width:11%'], [MAN, 'left:38%;top:30%;width:9%'], [HAT, 'left:47.6%;top:15%;width:9.5%', 'fill'], [MAN, 'left:86%;top:42%;width:5%;opacity:.7']],
      line: 'The man under the lamp with Edmund. I know that coat. I know that hat.' },
  ] },
];

// ---------- the other four: their own night ----------
const OTHERS: Record<string, { shots: Shot[]; last: string[] }> = {
  ray: { shots: [
    { place: 'THE PRECINCT, 1945', bg: POLICE, pan: 'in', pos: '50% 40%', bits: [[NOTEBOOK, 'left:36%;top:52%;width:18%;rotate:-4deg'], [CLOCK, 'left:66%;top:6%;width:12%']],
      line: 'The night desk. A typewriter, a carbon, and my father’s voice reading me the times.' },
    { place: 'THE PRECINCT, 1945', bg: POLICE, pan: 'r', pos: '60% 50%', bits: [['game/ray/call-hand.webp', 'left:30%;top:40%;width:22%;rotate:-8deg', 'slide'], [NOTEBOOK, 'left:40%;top:56%;width:16%;rotate:3deg']],
      line: 'Kessler in at three. Lark found at a quarter past. I typed it the way he said it.' },
  ], last: ['It’s my hand on the carbon. I never asked why.', 'It’s my hand on the carbon. He never looked at me while I typed.', 'Three-fifteen. I knew it wasn’t. I typed it anyway.'] },
  nora: { shots: [
    { place: 'THE CITY MORGUE', bg: MORGUE, pan: 'in', pos: '50% 50%', bits: [[CANDLE, 'left:20%;top:40%;width:7%', 'glow'], [CANDLE, 'left:74%;top:42%;width:6%', 'glow']],
      line: 'They pulled back the sheet. The water had had him a week. The coat was Dewey’s coat.' },
    { place: 'THE CITY MORGUE', bg: MORGUE, pan: 'out', pos: '50% 60%', bits: [['game/nora/call-hand.webp', 'left:38%;top:48%;width:22%;rotate:6deg']],
      line: 'I said his name. They wrote it down. Somebody brought me tea.' },
  ], last: ['I never looked at the hands.', 'I never looked at the hands. Dewey bit his nails. This man didn’t.', 'I knew at the door. I said his name anyway, and it bought him a life.'] },
  john: { shots: [
    { place: 'A BENCH ACROSS FROM THE COURIER, 1945', bg: BENCH, pan: 'r', pos: '30% 50%', bits: [[BOTTLE, 'left:14%;top:54%;width:5%;rotate:-20deg'], [MAN, 'left:62%;top:30%;width:7%', 'sway']],
      line: 'A bench, a bottle, rain. A man in the booth across the street, talking low.' },
    { place: 'A BENCH ACROSS FROM THE COURIER, 1945', bg: BENCH, pan: 'in', pos: '60% 40%', bits: [[CLOCK, 'left:44%;top:10%;width:14%'], [PHONE, 'left:60%;top:46%;width:14%']],
      line: 'Twenty past two by the clock on the Courier. He hung up and looked right at me.' },
  ], last: ['Then nothing until the cell.', 'Then nothing until the cell. A desk sergeant, booking me at five to three.', 'I saw his face. I’ve been seeing it every night since. I just never knew whose it was.'] },
  pruitt: { shots: [
    { place: 'THE ATTORNEY ROOM, STATE PRISON', bg: VISIT, pan: 'in', pos: '50% 50%', bits: [[MAN, 'left:44%;top:16%;width:12%;opacity:.55;filter:blur(2px)'], [NOTEBOOK, 'left:22%;top:58%;width:16%;rotate:-6deg']],
      line: 'Frosted glass, and Abrams behind it. Three years of appeals in a box at my feet.' },
    { place: 'THE ATTORNEY ROOM, STATE PRISON', bg: VISIT, pan: 'out', pos: '50% 60%', bits: [['game/pruitt/call-hand.webp', 'left:40%;top:30%;width:20%;rotate:-6deg']],
      line: 'I put my hand on the glass. I told him I’d come back tomorrow.' },
  ], last: ['He said he’d be here.', 'He said he’d be here. The envelope in my coat said who was paying me.', 'Two envelopes. Two men paying me. I promised him anyway.'] },
};

// ---------- 3:15: Crane dies on the waterfront (playtest Dec 13: "better indicator of Crane's death, maybe a cut scene") ----------
// The waterfront strip from the street backdrops; Crane is the plain silhouette (no faces, no eyes).
const PIER = B('de6029cceecd700008014ae5f8f24af2');
const craneShots = (where: string): Shot[] => [
  { place: 'COYLE’S PIER, 3:14 AM', bg: PIER, pan: 'in', pos: '50% 55%', bits: [[MAN, 'left:13%;top:16%;width:7%;filter:brightness(.25)', 'sway'], [CLOCK, 'left:4%;top:56%;width:11%']],
    line: 'Coyle’s pier. Fog off the water, and an old man at the end of the boards, waiting for somebody who isn’t coming.' },
  { place: 'COYLE’S PIER, 3:15 AM', bg: PIER, pan: 'out', pos: '60% 50%', flash: true, bits: [[MAN, 'left:13%;top:16%;width:7%;filter:brightness(.25)', 'flinch']],
    line: 'One shot across the water. The gulls go up. Nobody else does.' },
  { place: 'COYLE’S PIER, 3:16 AM', bg: PIER, pan: 'in', pos: '62% 70%', bits: [[MAN, 'left:42%;top:34%;width:8%;filter:brightness(0) drop-shadow(2px 0 0 #e9e4d8) drop-shadow(-2px 0 0 #e9e4d8) drop-shadow(0 2px 0 #e9e4d8) drop-shadow(0 -2px 0 #e9e4d8)', 'fall']],
    line: `Silas Crane is dead. It happens at this minute every night, ${where}.` },
];
// round 3 playtest: waiting on the pier until 3:15 ends with you catching the man who did it, before you sit him down.
const HERO_NAME: Record<string, string> = { kessler: 'Kessler', ray: 'Doyle', nora: 'Nora', john: 'John', pruitt: 'Pruitt' };
const catchShots = (hero: string): Shot[] => [
  { place: 'COYLE’S PIER, 3:16 AM', bg: PIER, pan: 'r', pos: '70% 55%', bits: [[MAN, 'left:66%;top:30%;width:7%', 'walk'], [HAT, 'left:6%;top:58%;width:12%;rotate:-8deg']],
    line: 'He doesn’t run. He walks, like a man going home from a late shift, the gun already gone off the end of the boards.' },
  { place: 'COYLE’S PIER, 3:16 AM', bg: PIER, pan: 'in', pos: '62% 50%', bits: [[MAN, 'left:52%;top:28%;width:9%', 'flinch'], [HAND, 'left:38%;top:34%;width:20%;rotate:-18deg', 'slide']],
    line: `${hero === 'kessler' ? 'I' : HERO_NAME[hero] ?? 'I'} ${hero === 'kessler' ? 'get' : 'gets'} a hand on his collar before he reaches the street. He doesn’t fight it. They never do, the small ones.` },
  { place: 'COYLE’S PIER, 3:17 AM', bg: PIER, pan: 'out', pos: '50% 60%', bits: [[MAN, 'left:44%;top:36%;width:9%;filter:brightness(.6)'], [CHAIR, 'left:42%;top:58%;width:12%']],
    line: 'A crate by the bollards. Sit down. The fog closes in around the two of us, and the old man in the water doesn’t say a word.' },
];
/** 3:15 has passed: Crane's death as a short cut scene. Enter or a click for each shot. caughtBy: the hero who waited on the pier and catches the killer. */
export function playCrane(where: string, done: () => void, caughtBy?: string): void {
  shots = [...craneShots(where), ...(caughtBy ? catchShots(caughtBy) : [])]; beats = []; seen = 0; header = '[3:15]'; title = 'THE WATERFRONT'; strip = false;
  at = 0; gave = caughtBy ? ['[CRANE IS DEAD]', '[CAUGHT HIM]'] : ['[CRANE IS DEAD]']; after = done;
  open();
}

// ---------- Dec 18: a boss or a suspect goes down (the person: "when defeating suspects or bosses, give cutscenes") ----------
// Three shots on the fight's own place (bg), with cut-outs from the kit. No faces: the silhouette stands in for them.
const DOWN: Record<string, { title: string; shots: [string, Bit[], string][] }> = {
  moreau: { title: 'FELIX MOREAU', shots: [
    ['THE TRAYS', [[TRAY, 'left:30%;top:60%;width:28%'], [SAFE, 'left:10%;top:8%;width:14%', 'glow']], 'He puts the tongs down very carefully, like they might go off. His hands won’t stop.'],
    ['THE BACK SHELF', [[ENLARGER, 'left:60%;top:2%;width:18%'], [HAND, 'left:34%;top:40%;width:22%;rotate:-14deg', 'slide']], 'He reaches behind the enlarger without looking. He always knew exactly where it was.'],
    ['WHAT HE GIVES UP', [[ENVELOPE, 'left:42%;top:44%;width:14%;rotate:6deg', 'slide'], [HAND, 'left:24%;top:48%;width:20%;rotate:8deg']], '"I only did the printing," he says. They all only did the printing.'],
  ] },
  vivian: { title: 'VIVIAN LARK', shots: [
    ['HER GLASS', [[CUP, 'left:40%;top:58%;width:12%'], [CANDLE, 'left:68%;top:30%;width:7%', 'glow']], 'She sets the glass down and doesn’t pick it up again. The widow is gone. Someone tired is sitting there instead.'],
    ['HER HANDS', [[HAND, 'left:36%;top:42%;width:22%;rotate:-6deg'], [NOTEBOOK, 'left:58%;top:56%;width:12%;rotate:8deg']], '"Edmund was writing about you," she says. "Every night. I read it after."'],
    ['WHAT SHE GIVES UP', [[ENVELOPE, 'left:44%;top:46%;width:13%;rotate:-5deg', 'slide']], 'She doesn’t cry. That’s the worst of it. She just tells me, and then she looks at me like she always knew.'],
  ] },
  whitcomb: { title: 'LYLE WHITCOMB', shots: [
    ['THE PHONE', [[PHONE, 'left:58%;top:40%;width:16%;rotate:-6deg'], [CUP, 'left:28%;top:60%;width:11%']], 'He reaches for the phone, and stops halfway. There’s nobody left to call at this hour.'],
    ['THE GLASSES', [[HAND, 'left:40%;top:38%;width:20%;rotate:10deg'], [CLOCK, 'left:72%;top:6%;width:12%']], 'He folds his glasses, one arm, then the other. "Off the record," he says, which means it isn’t.'],
    ['WHAT HE GIVES UP', [[ENVELOPE, 'left:42%;top:50%;width:13%;rotate:4deg', 'slide']], 'A time, a place, a name. The paper knew all along. The paper just didn’t print it.'],
  ] },
  deacon: { title: 'THE DEACON', shots: [
    ['THE TABLE', [[BOTTLE, 'left:60%;top:30%;width:5%;rotate:-20deg'], [CUP, 'left:30%;top:60%;width:11%']], 'His boys look at him for the word. It doesn’t come. They’ve never seen him without one.'],
    ['THE DRAWER', [[HAND, 'left:34%;top:46%;width:22%;rotate:-10deg', 'slide'], [ASHTRAY, 'left:62%;top:58%;width:12%']], 'He opens the drawer and leaves it open. "Take what you came for. God knows I can’t stop you."'],
    ['THE BLESSING', [[CANDLE, 'left:48%;top:28%;width:7%', 'glow'], [MAN, 'left:20%;top:30%;width:8%;filter:brightness(.4)']], '"Go with God, Walter." He means it as a curse. I take it anyway.'],
  ] },
  nobody: { title: 'THE NOBODY', shots: [
    ['THE KNIFE', [[HAND, 'left:40%;top:40%;width:22%;rotate:-18deg', 'slide'], [MAN, 'left:62%;top:30%;width:9%;filter:brightness(.5)', 'flinch']], 'The knife goes off the end of the pier. He watches it go like it was the last thing he owned.'],
    ['THE CRATE', [[CHAIR, 'left:42%;top:56%;width:12%'], [MAN, 'left:44%;top:32%;width:9%;filter:brightness(.6)']], 'He sits back down on the crate. He looks smaller than any man who could have done it.'],
    ['THE REASON', [[CLOCK, 'left:8%;top:52%;width:11%'], [MAN, 'left:13%;top:16%;width:7%;filter:brightness(.25)']], 'He tells me why. It’s a small reason. It’s always a small reason.'],
  ] },
  coyle: { title: 'IRON MIKE COYLE', shots: [
    ['THE BOARDS', [[MAN, 'left:40%;top:40%;width:10%', 'fall']], 'Coyle goes down on the wet boards like a crate off a hook. The pier shakes with him.'],
    ['THE DOCKHANDS', [[MAN, 'left:70%;top:30%;width:6%;opacity:.8', 'walk'], [MAN, 'left:80%;top:34%;width:5%;opacity:.7', 'walk']], 'His men look at him, then at me, and remember somewhere else they ought to be.'],
    ['THE HOOK', [[HAND, 'left:38%;top:44%;width:20%;rotate:-8deg']], '"All right," he says from the boards. "He’s back of the crates. Go on, then, copper."'],
  ] },
  choirboy: { title: 'THE CHOIRBOY', shots: [
    ['THE LAST VERSE', [[MAN, 'left:44%;top:34%;width:9%', 'fall']], 'The hymn stops in the middle of a line. He goes down singing, and then he doesn’t.'],
    ['THE GLOVES', [[HAND, 'left:34%;top:46%;width:22%;rotate:12deg'], [NOTEBOOK, 'left:58%;top:58%;width:12%;rotate:-8deg']], '"Sorry, mister," he says from the floor, and means it. He always means it.'],
    ['THE BACK ROOM', [[ENVELOPE, 'left:44%;top:48%;width:12%', 'slide']], 'Word will beat me to the jazz club. The Deacon’s door is open tonight.'],
  ] },
  shaw: { title: 'MICKEY SHAW', shots: [
    ['THE STEPS', [[MAN, 'left:44%;top:34%;width:9%', 'fall']], 'Mickey sits down hard on the steps. He doesn’t try to get up.'],
    ['THE BADGE', [[HAND, 'left:38%;top:44%;width:20%;rotate:-10deg'], [NOTEBOOK, 'left:58%;top:56%;width:12%']], '"Twenty years," he says. "Twenty years I covered for you, Walt."'],
    ['THE DOOR', [[LAMP, 'left:44%;top:-6%;width:11%']], 'He waves me past. The lantern over the door is still lit. It always is.'],
  ] },
};
export const DEFEAT_KEYS = Object.keys(DOWN);
/** A boss or suspect is down: three shots on the fight's own place. who: a DOWN key; bg: the place's picture. */
export function playDefeat(who: string, bg: string, give: string[], done: () => void): void {
  const d = DOWN[who];
  if (!d) { done(); return; }
  shots = d.shots.map(([place, bits, line], i) => ({ place, bg, pan: (['in', 'r', 'out'] as const)[i % 3], pos: ['50% 50%', '40% 60%', '60% 50%'][i % 3], bits, line, flash: i === 0 }));
  beats = []; seen = 0; header = '[DOWN]'; title = d.title; strip = false;
  at = 0; gave = give; after = done;
  open();
}

let el: HTMLElement | null = null;
let shots: Shot[] = [], at = 0, after: (() => void) | null = null, beats: number[] = [], seen = 0, gave: string[] = [], header = '', title = 'FLASHBACK', strip = true;

/** Play a Flashback. k = which relive this is (1, 2, 3). gave = the stamps for what it gave and cost. */
export function playFlashback(hero: string, k: number, give: string[], done: () => void): void {
  const n = Math.max(1, Math.min(3, k));
  if (hero === 'kessler' || !OTHERS[hero]) {
    const sc = KESSLER[n - 1]!;
    shots = sc.shots; beats = sc.beats; seen = (KESSLER[n - 2]?.beats.at(-1) ?? 0);
  } else {
    const o = OTHERS[hero]!;
    shots = [...o.shots, { ...o.shots.at(-1)!, line: o.last[n - 1]!, pan: 'in' }]; beats = [n]; seen = n - 1;
  }
  header = hero === 'kessler' || !OTHERS[hero] ? `[${n} OF 3]` : `[${n}]`; title = 'FLASHBACK'; strip = true;
  at = 0; gave = give; after = done;
  open();
}

// ---------- Dec 18 (the person): memories as cut scenes, and every scene watched again from the case board ----------
// A memory is shown where it came back to him: the prints of the Flashback and the stops' prints, his own words typed under.
const MEMORY_SCENES: Record<string, Shot[]> = {
  'why-i-did-it': [
    { place: 'THE COURIER, LARK’S DESK', bg: STREET, pan: 'in', pos: '40% 45%', bits: [[NOTEBOOK, 'left:34%;top:52%;width:16%;rotate:-6deg', 'slide'], [ENVELOPE, 'left:54%;top:56%;width:10%;rotate:8deg']],
      line: 'Edmund’s desk at the Courier. Three typed pages, and my name on every one of them.' },
    { place: 'THE COURIER, LARK’S DESK', bg: STREET, pan: 'out', pos: '60% 50%', bits: [[HAND, 'left:30%;top:44%;width:22%;rotate:-10deg', 'pocket']],
      line: 'Lark was writing about me. That’s why. That was always why.' },
  ],
  'how-i-did-it': [
    { place: 'MOREAU’S STUDIO', bg: STUDIO_FB, pan: 'in', pos: '50% 50%', bits: [[SAFE, 'left:12%;top:8%;width:14%', 'glow'], [ENLARGER, 'left:62%;top:0;width:18%'], [TRAY, 'left:30%;top:62%;width:26%']],
      line: 'The safelight on. Moreau with the paste and the blade, two prints on the bench.' },
    { place: 'MOREAU’S STUDIO', bg: STUDIO_FB, pan: 'in', pos: '30% 60%', bits: [[HAND, 'left:44%;top:36%;width:22%;rotate:-16deg', 'set'], [SAFE, 'left:12%;top:8%;width:14%', 'glow']],
      line: 'I held the lamp while he pasted. My hand. Steady as you like.' },
  ],
  'when-i-did-it': [
    { place: 'ACROSS FROM THE COURIER', bg: STREET, pan: 'r', pos: '30% 40%', bits: [[PHONE, 'left:14%;top:44%;width:18%;rotate:-10deg'], [MAN, 'left:58%;top:8%;width:4%;opacity:.8;filter:brightness(1.8)', 'sway']],
      line: 'The booth across the street from the Courier. Rain on the glass.' },
    { place: 'ACROSS FROM THE COURIER', bg: STREET, pan: 'l', pos: '60% 50%', bits: [[MAN, 'left:44%;top:30%;width:8%', 'walk'], [CLOCK, 'left:70%;top:8%;width:12%']],
      line: 'I wasn’t waiting for a cab. I was waiting for him to come out.' },
  ],
  'the-negative': [
    { place: 'THE HILL STREET, THE REAL PRINT', bg: HILL, pan: 'in', pos: '50% 40%', hole: true, filled: true, bits: [[LAMP, 'left:44%;top:-6%;width:11%'], [MAN, 'left:38%;top:30%;width:9%'], [HAT, 'left:47.6%;top:15%;width:9.5%', 'fill']],
      line: 'The negative. The man under the lamp with Edmund. The coat, the hat. Mine.' },
  ],
};
/** A caught lie's memory: where the suspect sits, and what the lie was. */
const LIE_PLACE: Record<string, [string, string, string]> = {
  'not-so-small': ['game/map/print-studio.webp', 'MOREAU’S STUDIO', 'Moreau’s small lie, caught. It wasn’t small.'],
  'alibi-in-pieces': ['game/map/print-courier.webp', 'THE COURIER BUILDING', 'Whitcomb’s alibi, in pieces on the table between us.'],
  'not-a-good-man': ['game/map/print-hotel-bar.webp', 'THE HOTEL BAR', 'Vivian said he was a good man. She knew better. So did I.'],
  'too-smooth': ['game/map/print-courier.webp', 'THE COURIER BUILDING', 'Too smooth. Nobody remembers a night that well unless he rehearsed it.'],
  'sermon-on-motive': ['game/map/print-chapel.webp', 'THE CHAPEL', 'The Deacon’s sermon on why. He was preaching at me.'],
  'sermon-on-means': ['game/map/print-chapel.webp', 'THE CHAPEL', 'The Deacon’s sermon on how. He knew whose hands.'],
  'sermon-on-opportunity': ['game/map/print-chapel.webp', 'THE CHAPEL', 'The Deacon’s sermon on when. He had the hour right.'],
  'nobody-home': ['game/map/print-waterfront.webp', 'THE WATERFRONT', 'Home all night, he said. Nobody was home.'],
};
const memoryShots = (id: string, name: string): Shot[] => {
  if (MEMORY_SCENES[id]) return MEMORY_SCENES[id]!;
  const [bg, place, line] = LIE_PLACE[id] ?? ['game/map/print-flashback.webp', 'A MEMORY', `${name}. It comes back now, clear as a print.`];
  return [{ place, bg, pan: 'in', pos: '50% 50%', bits: [[HAND, 'left:30%;top:46%;width:22%;rotate:-8deg', 'slide']], line }];
};
/** What a reel is called on the case board's shelf. */
export function reelName(id: string, cardName: (id: string) => string): string {
  const [k, a, b] = id.split(':');
  if (k === 'fb') return `FLASHBACK ${b}`;
  if (k === 'crane') return a ? 'CRANE, AND THE CATCH' : 'CRANE AT 3:15';
  if (k === 'mem') return cardName(a!).toUpperCase();
  if (k === 'down') return `${DOWN[a!]?.title ?? a!.toUpperCase()} GOES DOWN`;
  return id.toUpperCase();
}
/** Watch a scene again (from the case board, or right after a memory came back). */
export function playReel(id: string, cardName: (id: string) => string, done: () => void): void {
  const [k, a, b] = id.split(':');
  if (k === 'fb') { playFlashback(a!, Number(b) || 1, ['[WATCHED AGAIN]'], done); return; }
  if (k === 'crane') { playCrane('on the waterfront', done, a || undefined); return; }
  if (k === 'down') { playDefeat(a!, id.split(':').slice(2).join(':'), ['[WATCHED AGAIN]'], done); return; }
  if (k === 'mem') {
    shots = memoryShots(a!, cardName(a!)); beats = []; seen = 0; header = '[A MEMORY]'; title = 'MEMORY'; strip = false;
    at = 0; gave = [`[${cardName(a!).toUpperCase()}]`]; after = done;
    open();
    return;
  }
  done();
}

function open(): void {
  const stage = document.getElementById('stage');
  if (!stage) { after?.(); return; }
  el?.remove();
  el = document.createElement('div');
  el.id = 'cut';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', title === 'FLASHBACK' ? 'Flashback' : 'Cut scene');
  stage.appendChild(el);
  el.addEventListener('click', (e) => { e.stopPropagation(); next(); });
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  window.addEventListener('keydown', onKey, true);
  audio.sfx('reel');
  draw(true);
}
function onKey(e: KeyboardEvent): void {
  if (!el) return;
  if (!el.isConnected) { close(); return; } // the screen was redrawn under it: never keep holding the keys (qf Dec 17: map dead after a loop)
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return; } // no skipping: Enter or a click, shot by shot
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); next(); return; }
  e.stopImmediatePropagation();
}
function next(): void {
  if (!el) return;
  if (typing()) { finishAll(); audio.stopSfx(); return; }
  if (at >= shots.length - 1) { if (el.classList.contains('ending')) close(); else { el.classList.add('ending'); audio.sfx('stamp'); } return; }
  at++;
  audio.stopSfx();
  audio.sfx('reel', { vol: 0.5, rate: 1.2 });
  draw(false);
}
function close(): void {
  audio.stopSfx();
  window.removeEventListener('keydown', onKey, true);
  const e = el; el = null;
  if (e) { e.classList.add('out'); window.setTimeout(() => e.remove(), 450); }
  const f = after; after = null; f?.();
}

function draw(first: boolean): void {
  if (!el) return;
  const s = shots[at]!;
  const bits = s.bits.map(([src, css, move]) => `<img class="cut-bit${move ? ` mv-${move}` : ''}" src="${src}" alt="" style="${css}">`).join('');
  // the strip of seven frames: seen ones small bone prints, this relive's lifted, the rest unexposed and numbered
  const total = beats.length === 1 && header.length < 6 ? 3 : 7;
  let film = '';
  if (strip) for (let i = 1; i <= total; i++) film += `<span class="${beats.includes(i) ? 'now' : i <= seen ? 'seen' : 'dark'}">${i <= seen || beats.includes(i) ? '' : i}</span>`;
  const hole = s.hole ? `<i class="cut-hole${s.filled ? ' filled' : ''}"></i>` : '';
  el.innerHTML =
    '<div class="cut-bar top"></div><div class="cut-bar bot"></div>' +
    `<div class="cut-frame${first ? ' first' : ''}"><div class="cut-print pan-${s.pan ?? 'in'}" style="background-image:url(${s.bg});background-position:${s.pos ?? '50% 50%'}"></div>${hole}${bits}` +
    `${s.flash ? '<i class="cut-flash"></i>' : ''}<i class="cut-grain"></i><i class="cut-leak"></i></div>` +
    `<div class="cut-head"><span class="cut-fb">${esc(title)}</span><span class="cut-n${title === 'FLASHBACK' ? '' : ' red'}">${header}</span><span class="cut-place">${esc(s.place)}</span></div>` +
    `<p class="cut-line"><span class="ty" data-voice="him">${esc(s.line)}</span></p>` +
    (film ? `<div class="cut-strip">${film}</div>` : '') +
    `<div class="cut-give">${gave.map((g) => `<b>${esc(g)}</b>`).join('')}</div>` +
    '<i class="cut-more" aria-hidden="true"></i>';
  typeNew(el, 1.1);
}
