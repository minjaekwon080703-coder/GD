// The nine endings (Writing 2 - scenes.md, section 6), played as a strip of film (picked Dec 10, 2026):
// the frames run along the top, the current one opens up big with his line under it, and the last frame is
// the ending's photo with its stamp and, where one is written, the voice's last line in white.
// Sol Abrams is only ever a black silhouette (decided Dec 10), never his face.
// Frames are built from the game's real art: the backdrop strips, the kit pieces and the ending photos.
// Nothing in an ending is a lie, so nothing here is marked.
import type { EndingId } from '../../engine/night';
import { typedHtml } from '../typer';
import { esc } from '../util';

const B = (id: string): string => `blobs/${id}.webp`;
// the places (Screen-backdrops-street / -rooms) and the table's edge
const P = {
  docks: B('8d25bc356a914feac48febc812764e71'), downtown: B('6708da260ea8bbbd6d12a1d73c3757fa'), hills: B('65f9ea65b5de1617a65f44706f9ae3b2'),
  waterfront: B('de6029cceecd700008014ae5f8f24af2'), precinct: B('0adfe47dbf5f18ebfb41e06e50e6c4ff'), courier: B('149cd72916e165008accc956174b74e4'),
  jazz: B('be4a307e6bde773f124b1c55a9cc221d'), pub: B('c223aadf5081f2bc2311767899dbad03'), table: B('55255766a07f98ccbf7778f2bb1e739c'),
} as const;
type Place = keyof typeof P;
/** A thing laid on the frame: a kit piece, a print, or Abrams's silhouette. */
const KIT = { notebook: 'game/kit/notebook.webp', lighter: 'game/kit/lighter.webp', clock: 'game/kit/clock-face.webp', phone: 'game/map/print-phone.webp', envelope: 'game/kit/envelope.webp', abrams: 'game/kit/silhouette.webp' } as const;
type Thing = [what: keyof typeof KIT, css: string];

interface Frame { at: Place; look?: string; on?: Thing[]; line: string }
const DIM = 'grayscale(1) brightness(.6)';
const DAWN = 'grayscale(1) brightness(1.45) contrast(.8)';
const RED = 'grayscale(1) sepia(1) hue-rotate(-50deg) saturate(4) brightness(.55)';
const ON_TABLE = (w: keyof typeof KIT, rot = -6): Thing => [w, `left:20%;top:12%;width:60%;rotate:${rot}deg`];
const ABRAMS = (css: string): Thing => ['abrams', css];

const PHOTO: Record<EndingId, string> = {
  confession: 'eda24950da0517cdd2bfe0bcabee86b9', 'too-late': '84783f097830b403218272ba5017caf2', burned: '67c7a3e66d39f719e073000199926b28',
  'new-fixer': '52fcf965fbe1fdd7a9ef45f7df06a33a', 'silent-dawn': '83f11ec595a05693989e890e4a089f24', silenced: '99498d1433db5ce61e2a02f86b2896db',
  'half-truth': '2ea94a90b8ca096abdbb044c0682835b', 'too-many-loops': 'de28550cf96bce341fe9a4b265fd1b1c', erased: '0ae69f67f01cc51806a0e0af124deab3',
};
const NAME: Record<EndingId, string> = {
  confession: 'CONFESSION', 'too-late': 'TOO LATE', burned: 'BURNED', 'new-fixer': 'THE NEW FIXER', 'silent-dawn': 'SILENT DAWN',
  silenced: 'SILENCED', 'half-truth': 'HALF TRUTH', 'too-many-loops': 'TOO MANY LOOPS', erased: 'ERASED',
};
const VOICE: Partial<Record<EndingId, string>> = { confession: 'Good morning, Walter.', 'half-truth': 'Nearly, Walter.' };

// The frames before the photo. The photo's own line is LAST. Lines marked DRAFT in Gameplay.md are the ones
// added so a frame with Abrams's silhouette makes sense.
const FRAMES: Record<EndingId, Frame[]> = {
  confession: [
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('notebook')], line: 'I write my name in the notebook, under Crane’s. It’s the first thing I’ve signed in three years that was true.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.7)', line: 'Mickey is sitting on the precinct steps behind me with his hat off. He doesn’t follow me in.' },
    { at: 'hills', line: 'A desk sergeant and a form. He asks what it’s regarding. I tell him: I walked Edmund Lark under that lamp, and I put Sol Abrams in the picture in my place.' },
    { at: 'downtown', look: 'grayscale(1) brightness(.55)', on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'They get the governor on the telephone at twenty to six. I can hear it through the wall.' },
    { at: 'waterfront', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'The dawn comes up white over the bay. Somewhere a gate opens, and a man with a pencil in his pocket walks out of it.' },
  ],
  'half-truth': [
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('notebook', 4)], line: 'Crane’s confession goes in the way he signed it. Whitcomb’s money, the Deacon’s word, a voice on a telephone. No name on the voice.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:40%;bottom:-6%;height:90%')], line: 'The governor’s office calls the prison at half past five. Sol Abrams walks out of the gate at noon with a pencil in his breast pocket.' },
    { at: 'courier', look: DIM, line: 'The Courier runs it across the front page. Whitcomb isn’t at his desk to read it.' },
    { at: 'downtown', look: 'grayscale(1) brightness(1.1)', on: [ABRAMS('left:62%;bottom:-6%;height:70%')], line: 'I stand in the crowd at the gate. Abrams sees me and lifts his hand. He thinks I had something to do with it. He’s right.' },
  ],
  silenced: [
    { at: 'waterfront', look: DIM, line: 'I take the old man off Coyle’s pier before his quarter past three. He tells me all of it, and whose voice it was on the telephone. He’s glad it’s me he’s telling.' },
    { at: 'waterfront', look: 'grayscale(1) brightness(.25)', line: 'Nobody else is going to hear it. I see to that.' },
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:4%;bottom:-6%;height:80%;opacity:.35')], line: 'Six o’clock. Abrams goes without a word against anybody.' },
  ],
  burned: [
    { at: 'jazz', look: DIM, line: 'Crane is dead by the water, same as always. The Deacon opens the drawer and lays the key down between us.' },
    { at: 'table', look: 'brightness(.4)', on: [ON_TABLE('lighter', 8)], line: 'I use my own lighter. The film curls from the corner where I’m standing.' },
    { at: 'jazz', look: 'grayscale(1) brightness(.35)', line: 'He watches it go and says nothing. I’ve been preached at by experts. This is worse.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock. Abrams dies for a picture that doesn’t exist anymore. Nobody can ever prove a thing.' },
  ],
  'new-fixer': [
    { at: 'jazz', look: DIM, line: 'Crane’s chair is empty, the Deacon says. He doesn’t make it sound like an offer. He makes it sound like arithmetic.' },
    { at: 'jazz', look: RED, line: 'I sit down in it. It fits.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%;rotate:180deg']], line: 'Six o’clock. I don’t look at the clock.' },
  ],
  'silent-dawn': [
    { at: 'downtown', look: DIM, on: [['phone', 'left:58%;top:12%;width:34%;rotate:-3deg']], line: '' }, // the first line depends on how it came (lineFor)
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock. Abrams.' },
    { at: 'hills', look: 'grayscale(1) brightness(1.05) contrast(.85)', line: 'The sun comes up grey over the hill street. An ordinary morning. I’ve been asking for one for a long time.' },
  ],
  'too-late': [
    { at: 'precinct', look: 'grayscale(1) brightness(.6)', line: 'Crane is dead. I go in anyway. Past Mickey, past the man I used to be.' },
    { at: 'hills', look: DIM, line: 'A desk sergeant and a form. I say it. The same sentence, word for word.' },
    { at: 'downtown', look: DIM, on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'He writes it down and makes a call. Without the old man’s word, nobody will wake a governor at ten to six on the say-so of one ex-cop.' },
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock comes while they’re still looking for a judge.' },
  ],
  erased: [
    { at: 'hills', look: DIM, line: 'He’s better at this than I am. He’s had more practice being me.' },
    { at: 'hills', look: 'grayscale(1) brightness(.3)', line: 'The street. The lamp. I look for the place I was standing, and' },
  ],
  'too-many-loops': [
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%']], line: 'Seven nights. I had the sentence the whole time, and I never got it said.' },
    { at: 'downtown', look: DIM, on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'Ten o’clock. The telephone doesn’t ring for me.' },
    { at: 'docks', look: DIM, line: 'Mickey is at my door before the rain starts. He knows where I’ll walk, who I’ll see and what I’ll say to them. He’s got it written down.' },
    { at: 'pub', look: DIM, line: 'Shaw: I can fix it, Walt. I’ve got all the time in the world. Sit down.' },
  ],
};
/** The line under the photo, the last frame. */
const LAST: Record<EndingId, string> = {
  confession: 'Tomorrow there will be a tomorrow.',
  'half-truth': 'My watch says ten o’clock. It’s starting to rain.',
  silenced: 'I wait for the sky. It doesn’t come. The water under the pier stays black, and the telephone doesn’t ring.',
  burned: 'That’s what I wanted. I keep saying so.',
  'new-fixer': 'There’s a man up in the Hills who does fine work with a knife and a pot of gum. I’ll have something for him by the end of the week.',
  'silent-dawn': 'The telephone doesn’t ring. It doesn’t ring the next night either. Nobody calls me Walter.',
  'too-late': 'Vivian is there by a quarter past. She hears the sentence. She nods once. It’s what she asked for, and it’s fifteen minutes late.',
  erased: '*There is a hole in the photograph where a man was.',
  'too-many-loops': 'He means it kindly. That’s the part I can’t get past.',
};

function framesFor(id: EndingId, how: 'hang' | 'walk' | undefined): Frame[] {
  const f = FRAMES[id].map((x) => ({ ...x }));
  if (id === 'silent-dawn') {
    f[0]!.line = how === 'hang' ? 'I put the receiver back on its hook while it’s still talking.' : 'I had the word in my hand, and I put it down.';
    if (how !== 'hang') { f[0]!.at = 'precinct'; f[0]!.on = []; }
  }
  return f;
}
/** How many frames an ending has, the photo included. */
export const endingLength = (id: EndingId): number => FRAMES[id].length + 1;

const thing = ([w, css]: Thing): string => `<img src="${KIT[w]}" alt="" style="position:absolute;${css};filter:grayscale(1)${w === 'phone' ? ';box-shadow:0 8px 16px #000' : ''}">`;
const pic = (f: Frame | 'photo', id: EndingId): string => (f === 'photo'
  ? `<img src="${B(PHOTO[id])}" alt="The ${NAME[id].toLowerCase()} ending photo" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
  : `<img src="${P[f.at]}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${f.look ?? DIM}">${(f.on ?? []).map(thing).join('')}`);

/** The ending on screen at frame `at` (0 = the first frame; the last is the photo). */
export function endingHtml(id: EndingId, how: 'hang' | 'walk' | undefined, at: number): string {
  const fr = framesFor(id, how), all: (Frame | 'photo')[] = [...fr, 'photo'], i = Math.min(at, all.length - 1), last = i === all.length - 1;
  const x0 = 640 - 93 - i * 200; // the current frame sits in the middle of the strip
  const strip = '<div class="e-strip"><i class="e-holes"></i><i class="e-holes b"></i>' +
    `<div class="e-roll" style="translate:${x0}px 0">${all.map((f, k) => `<div class="e-fr${k === i ? ' now' : k < i ? ' past' : ''}" style="left:${k * 200}px">${pic(f, id)}</div><span class="e-no" style="left:${k * 200}px">${k + 14}A</span>`).join('')}</div></div>`;
  const line = last ? LAST[id] : (all[i] as Frame).line, stage = line.startsWith('*');
  const m = /^(Shaw): (.*)$/.exec(line);
  const text = stage ? `<p class="e-line e-stage">${esc(line.slice(1))}</p>`
    : m ? `<p class="e-line"><b>${m[1]}:</b> ${typedHtml(m[2]!, 'them')}</p>` : `<p class="e-line">${typedHtml(line)}</p>`;
  return `<div class="screen ending e-${id}" data-act="e-next">${strip}` +
    `<div class="e-big${last ? ' photo' : ''}" data-k="${i}">${pic(all[i]!, id)}<i class="e-vig"></i></div>${text}` +
    `<div class="e-side">KODAK SAFETY FILM  ${i + 1} OF ${all.length}</div>` +
    (last ? `${VOICE[id] ? `<p class="e-voice">${esc(VOICE[id]!)}</p>` : ''}<div class="e-stamp"><i>[${NAME[id]}]</i></div>` +
      '<div class="e-end"><span class="btnwrap"><button class="pbtn big" data-act="e-end">THE END</button></span></div>' : '') + '</div>';
}
