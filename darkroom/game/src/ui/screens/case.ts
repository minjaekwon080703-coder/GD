import { SIMPLE } from '../../data/simplify';
import { NIGHT } from '../../data/night';
// The case board (board: Screen-case-board): the cork with the seven photographs, the three clue
// cards as you earn them, and the WHO slot. With two clues one photograph is left to pin; with
// all three you pin a photograph and tie each clue to it with white string.
// Tying the last string makes the accusation (src/engine/night.ts 'accuse'): his own photo opens the
// precinct after 3:15; anyone else's is the warning, and the killer changes.
import { BOARD } from '../boards.gen';
import { LIE_MEMORIES } from '../../data/cards';
import { ENEMIES } from '../../data/enemies';
import { fill, type Vals } from '../tpl';

const SUS: Record<string, { name: string; cx: number; cy: number; src: string }> = {
  vivian: { name: 'Vivian Lark', cx: 170, cy: 131, src: 'blobs/7f90968febe8cf711deaaa2c24039d0d.webp' },
  moreau: { name: 'Felix Moreau', cx: 380, cy: 101, src: 'blobs/1a2125fa56e8fae54f288decc954d5b9.webp' },
  whitcomb: { name: 'Lyle Whitcomb', cx: 890, cy: 105, src: 'blobs/149cd72916e165008accc956174b74e4.webp' },
  deacon: { name: 'The Deacon', cx: 1110, cy: 153, src: 'blobs/a49b3c21ff1f993f63eee868cb95422c.webp' },
  shaw: { name: 'Mickey Shaw', cx: 1140, cy: 391, src: 'blobs/a79e106a655ce9eb9d406397778aaf4f.webp' },
  crane: { name: 'Silas Crane', cx: 150, cy: 401, src: 'blobs/511da539c72c6a78bb76e30e1e6a7b6a.webp' },
  nobody: { name: 'The Nobody', cx: 355, cy: 437, src: 'blobs/fe8b7a2f9ec565a720befac2783526c3.webp' },
};
/** key, the memory card that is the clue, its name on the board, who gave it up. */
const CLUES0: [string, string, string, string][] = [
  ['motive', 'why-i-did-it', 'WHY I DID IT', 'vivian'], ['means', 'how-i-did-it', 'HOW I DID IT', 'moreau'], ['opp', 'when-i-did-it', 'WHERE I WAS', 'whitcomb'],
];
const CLX: Record<string, number> = { motive: 380, means: 565, opp: 750 };
const HIM = 'blobs/57c52f92efbae9a05ff4b57f90c533b4.webp';

export interface CaseUi { who: string | null; tied: Record<string, boolean>; done: boolean }
export const newCaseUi = (): CaseUi => ({ who: null, tied: {}, done: false });

/** Whose lie a memory card was, if it was one. */
function lieOf(mem: string): { who: string; name: string } | null {
  const lie = Object.keys(LIE_MEMORIES).find((k) => LIE_MEMORIES[k] === mem);
  const who = lie && Object.values(ENEMIES).find((e) => e.moves.some((m) => m.lie?.id === lie));
  return who ? { who: who.id, name: lie![0]!.toUpperCase() + lie!.slice(1).replace(/-/g, ' ') } : null;
}

/** accused: the accusation already stands (it stays made across loops). accuse: tell the night's rules. */
export function caseHtml(memories: string[], loop: number, c: CaseUi, back: () => void, accused = false, accuse: (who: string) => void = () => {}, leads: Record<string, number> = {}, hold: Record<'motive' | 'means' | 'opp', string> = { motive: 'vivian', means: 'moreau', opp: 'whitcomb' }, loose: string[] = [], notes?: (step: string) => string): string {
  // the evidence shuffle (Dec 13): who holds which clue this game
  const CLUES = CLUES0.map(([k, m, nm]) => [k, m, nm, hold[k as 'motive']] as [string, string, string, string]);
  if (accused) { c.who = 'him'; c.tied = { motive: true, means: true, opp: true }; c.done = true; }
  const have = CLUES.filter((x) => memories.includes(x[1])).map((x) => x[0]), n = have.length;
  const v: Vals = { back, backCls: '', loop };
  for (const id of ['vivian', 'moreau', 'whitcomb']) {
    const lies = memories.map(lieOf).filter((l) => l && l.who === id), k = lies.length + CLUES.filter((x) => x[3] === id && memories.includes(x[1])).length;
    v['mem_' + id] = k ? `[${k} ${k === 1 ? 'MEMORY' : 'MEMORIES'}]` : '';
    v['lie_' + id] = lies[0] ? lies[0].name + ': caught' : '';
  }
  const choosing = n >= 3 && !c.done;
  v.offerHim = n >= 3 && c.who !== 'him' && !c.done; // pinning needs motive, means and opportunity (person, Dec 13)
  v.pinHim = () => { if (!c.done) { c.who = 'him'; c.tied = {}; } };
  for (const id of Object.keys(SUS)) {
    const can = choosing && c.who !== id;
    v['pc_' + id] = can ? 'can' : '';
    v['pa_' + id] = can ? ': pin this photo in the WHO slot instead' : '';
    v['pick_' + id] = () => { if (can) { c.who = id; c.tied = {}; } };
  }
  const who = c.who;
  Object.assign(v, {
    whoEmpty: !who, whoFilled: !!who, whoHint: n < 3 ? 'Nothing pins here until all three are found.' : 'Pin a photograph here.',
    whoSrc: who && who !== 'him' ? SUS[who]!.src : HIM, whoAlt: who === 'him' ? 'His own photograph, hat brim down' : who ? SUS[who]!.name : '', whoPos: who === 'him' ? '50% 30%' : '50% 50%',
  });
  const lines: Vals[] = [];
  for (const [k, , name, from] of CLUES) {
    const hasIt = have.includes(k), src = SUS[from]!;
    v['has_' + k] = hasIt; v['no_' + k] = !hasIt;
    if (hasIt) lines.push({ x1: CLX[k]! + 66, y1: 530, x2: src.cx, y2: src.cy });
    const canTie = hasIt && n >= 3 && !!who && !c.tied[k] && !c.done;
    v['cc_' + k] = c.tied[k] ? 'tied' : canTie ? 'can' : '';
    v['ca_' + k] = name + (c.tied[k] ? ', tied to the WHO slot' : canTie ? ': tie it to the WHO slot with white string' : '');
    v['tie_' + k] = () => { if (!canTie) return; c.tied[k] = true; c.done = CLUES.every((x) => c.tied[x[0]]); if (c.done && c.who) accuse(c.who); };
    if (c.tied[k]) lines.push({ x1: CLX[k]! + 66, y1: 530, x2: 640, y2: 300 });
  }
  v.lines = lines;
  const wrong = c.done && who !== 'him';
  v.verdict = c.done ? (wrong ? '[WRONG] [THE KILLER CHANGES]' : '[ACCUSED] [THE PRECINCT OPENS AFTER 3:15]') : '';
  v.verdictColor = wrong ? '#b04a44' : '#d8d8d8';
  v.step = n === 0 ? '[0 OF 3] Break them. Each one holds a piece.' : n === 1 ? '[1 OF 3] Break the others.' : n === 2 ? '[2 OF 3] Motive, means and opportunity. One is missing.'
    : c.done ? '' : who ? '[3 OF 3] Tie each clue to the WHO slot.' : '[3 OF 3] Pin a photograph, then tie the clues.';
  // a lead (Moreau or Whitcomb broken once): a scrap in the empty slot saying who to break again
  const LEAD: Record<string, [string, string]> = { means: [hold.means, hold.means.toUpperCase()], opp: [hold.opp, hold.opp.toUpperCase()] }; // only the Means holder still makes a lead (Dec 13 pacing)
  let extra = '';
  for (const [k, [id, name]] of Object.entries(LEAD)) {
    if (have.includes(k) || leads[id] === undefined) continue;
    const ph = SUS[id]?.src;
    // simplify part 6: the lead is shown, not told: half his photo, torn, with the loop to come back stamped on it
    extra += SIMPLE.shortTutor && ph
      ? `<div class="case-lead torn" style="left:${CLX[k]! + 6}px;top:540px" title="A lead, not the clue yet. Break ${name.toLowerCase()} again on loop ${leads[id]! + NIGHT.leadGap} or later${k === 'opp' ? ', or tail the killer home' : ''}."><img src="${ph}" alt=""><em>LOOP ${leads[id]! + NIGHT.leadGap}</em></div>`
      : `<div class="case-lead" style="left:${CLX[k]! + 6}px;top:556px"><b>A LEAD</b>Break ${name} again${k === 'opp' ? ' (or tail the killer home)' : ''} on loop ${leads[id]! + NIGHT.leadGap} or later.</div>`;
  }
  // loose ends (Dec 13): stray clues from street fights and the phone, pinned to the board
  if (loose.length) extra += `<div class="case-loose"><b>LOOSE ENDS</b>${loose.slice(-4).map((t) => `<div>${t.replace(/[<>&]/g, '')}</div>`).join('')}</div>`;
  // Dec 18 (playtest: too much overlap): the step line goes on THE CASE note (bottom left) instead of running across the
  // opportunity card, and the negative's slot moves into the corner, clear of the loose ends
  const step = String(v.step ?? '');
  if (notes) { v.step = ''; extra += notes(step); }
  return fill('case', BOARD.case!, v, false).replace('left: 1010px; top: 580px; width: 96px', 'left: 1160px; top: 586px; width: 96px').replace('left: 1016px; top: 630px', 'left: 1160px; top: 636px') + extra;
}
