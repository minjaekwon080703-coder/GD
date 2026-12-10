// The nine endings (Writing 2 - scenes.md, section 6): a few panels in Kessler's narration, the ending's
// name as a stamp, its photo (the endings gallery's prints), and the voice's last line in white where one is written.
// Nothing in an ending is a lie, so nothing here is marked.
import type { EndingId } from '../../engine/night';
import { esc } from '../util';

/** The gallery's photos, in the order of ENDINGS in src/engine/night.ts (and the pause board's endings string). */
const PHOTO: Record<EndingId, string> = {
  confession: 'eda24950da0517cdd2bfe0bcabee86b9', 'too-late': '84783f097830b403218272ba5017caf2', burned: '67c7a3e66d39f719e073000199926b28',
  'new-fixer': '52fcf965fbe1fdd7a9ef45f7df06a33a', 'silent-dawn': '83f11ec595a05693989e890e4a089f24', silenced: '99498d1433db5ce61e2a02f86b2896db',
  'half-truth': '2ea94a90b8ca096abdbb044c0682835b', 'too-many-loops': 'de28550cf96bce341fe9a4b265fd1b1c', erased: '0ae69f67f01cc51806a0e0af124deab3',
};
const NAME: Record<EndingId, string> = {
  confession: 'CONFESSION', 'too-late': 'TOO LATE', burned: 'BURNED', 'new-fixer': 'THE NEW FIXER', 'silent-dawn': 'SILENT DAWN',
  silenced: 'SILENCED', 'half-truth': 'HALF TRUTH', 'too-many-loops': 'TOO MANY LOOPS', erased: 'ERASED',
};
// A panel starting with '*' is a typed stage line, not his voice. '**x:**' starts a spoken or marked part in bold.
const PANELS: Record<EndingId, string[]> = {
  confession: [
    'I write my name in the notebook, under Crane’s. It’s the first thing I’ve signed in three years that was true.',
    'Mickey is sitting on the precinct steps behind me with his hat off. He doesn’t follow me in.',
    'A desk sergeant and a form. He asks what it’s regarding.',
    '**The sentence:** I walked Edmund Lark under that lamp, and I put Sol Abrams in the picture in my place.',
    'They get the governor on the telephone at twenty to six. I can hear it through the wall.',
    'The dawn comes up white over the bay. It’s the first one I’ve seen. Tomorrow there will be a tomorrow.',
  ],
  'half-truth': [
    'Crane’s confession goes in the way he signed it. Whitcomb’s money, the Deacon’s word, a voice on a telephone. No name on the voice.',
    'The governor’s office calls the prison at half past five. Sol Abrams walks out of the gate at noon with a pencil in his breast pocket.',
    'The Courier runs it across the front page. Whitcomb isn’t at his desk to read it.',
    'I stand in the crowd at the gate. Abrams sees me and lifts his hand. He thinks I had something to do with it. He’s right.',
    'My watch says ten o’clock. It’s starting to rain.',
  ],
  silenced: [
    'I take the old man off Coyle’s pier before his quarter past three. He tells me all of it, and whose voice it was on the telephone. He’s glad it’s me he’s telling.',
    'Nobody else is going to hear it. I see to that.',
    'Six o’clock. Abrams goes without a word against anybody.',
    'I wait for the sky. It doesn’t come. The water under the pier stays black, and the telephone doesn’t ring.',
  ],
  burned: [
    'Crane is dead by the water, same as always. The Deacon opens the drawer and lays the key down between us.',
    'I use my own lighter. The film curls from the corner where I’m standing.',
    'He watches it go and says nothing. I’ve been preached at by experts. This is worse.',
    'Six o’clock. Abrams dies for a picture that doesn’t exist anymore. Nobody can ever prove a thing. That’s what I wanted. I keep saying so.',
  ],
  'new-fixer': [
    'Crane’s chair is empty, the Deacon says. He doesn’t make it sound like an offer. He makes it sound like arithmetic.',
    'I sit down in it. It fits.',
    'Six o’clock. I don’t look at the clock.',
    'There’s a man up in the Hills who does fine work with a knife and a pot of gum. I’ll have something for him by the end of the week.',
  ],
  'silent-dawn': [
    '', // panel 1 depends on how it came (see panelsFor)
    'Six o’clock. Abrams.',
    'The sun comes up grey over the hill street. An ordinary morning. I’ve been asking for one for a long time.',
    'The telephone doesn’t ring. It doesn’t ring the next night either. Nobody calls me Walter.',
  ],
  'too-late': [
    'Crane is dead. I go in anyway. Past Mickey, past the man I used to be.',
    'A desk sergeant and a form. I say it. The same sentence, word for word.',
    'He writes it down and makes a call. Without the old man’s word, nobody will wake a governor at ten to six on the say-so of one ex-cop.',
    'Six o’clock comes while they’re still looking for a judge.',
    'Vivian is there by a quarter past. She hears the sentence. She nods once. It’s what she asked for, and it’s fifteen minutes late.',
  ],
  erased: [
    'He’s better at this than I am. He’s had more practice being me.',
    'The street. The lamp. I look for the place I was standing, and',
    '*There is a hole in the photograph where a man was.',
  ],
  'too-many-loops': [
    'Seven nights. I had the sentence the whole time, and I never got it said.',
    'Ten o’clock. The telephone doesn’t ring for me.',
    'Mickey is at my door before the rain starts. He knows where I’ll walk, who I’ll see and what I’ll say to them. He’s got it written down.',
    '**Shaw:** I can fix it, Walt. I’ve got all the time in the world. Sit down.',
    'He means it kindly. That’s the part I can’t get past.',
  ],
};
const VOICE: Partial<Record<EndingId, string>> = { confession: 'Good morning, Walter.', 'half-truth': 'Nearly, Walter.' };

function panelsFor(id: EndingId, how: 'hang' | 'walk' | undefined): string[] {
  const p = [...PANELS[id]];
  if (id === 'silent-dawn') p[0] = how === 'hang' ? 'I put the receiver back on its hook while it’s still talking.' : 'I had the word in my hand, and I put it down.';
  return p;
}

const panelHtml = (t: string, i: number): string => {
  const d = `style="animation-delay:${(0.6 + i * 1.3).toFixed(1)}s"`;
  const m = /^\*\*(.+?):\*\* (.*)$/.exec(t);
  if (m) return `<p ${d}><b>${esc(m[1]!)}:</b> ${esc(m[2]!)}</p>`;
  return t.startsWith('*') ? `<p class="e-stage" ${d}>${esc(t.slice(1))}</p>` : `<p ${d}>${esc(t)}</p>`;
};

export function endingHtml(id: EndingId, how?: 'hang' | 'walk'): string {
  const p = panelsFor(id, how), last = 0.6 + p.length * 1.3;
  return `<div class="screen ending e-${id}">` +
    `<div class="e-photo" style="animation-delay:${last.toFixed(1)}s"><img src="blobs/${PHOTO[id]}.webp" alt="The ${NAME[id].toLowerCase()} ending photo"></div>` +
    `<div class="e-text">${p.map(panelHtml).join('')}` +
    (VOICE[id] ? `<p class="e-voice" style="animation-delay:${(last + 1.2).toFixed(1)}s">${esc(VOICE[id]!)}</p>` : '') + '</div>' +
    `<div class="e-stamp" style="animation-delay:${(last + 0.6).toFixed(1)}s"><i>[${NAME[id]}]</i></div>` +
    `<div class="e-end" style="animation-delay:${(last + 2).toFixed(1)}s"><span class="btnwrap"><button class="pbtn big" data-act="e-end">THE END</button></span></div></div>`;
}
