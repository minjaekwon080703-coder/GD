// A whole case for Kessler, loop after loop (Dec 13, 2026): how many loops it takes to pin the killer and finish,
// and how often a case is lost to the loop limit. A rough model, not the real map: each night is a list of fights in
// a plausible order, the deck grows with each win, the clock runs on each fight's minutes plus walking.
// Clue rule "now": breaking Vivian / Moreau / Whitcomb gives their clue. Rule "second" (the Dec 13 change): the clue only
// comes when you already hold one of that suspect's lie memories from an earlier night (you bring their lie back to them).
// KEEP=1: one card remembered at each dawn, up to 3 (the Dec 13 change). Not a pass/fail test.
// RULE=gap2 is what the game does now (Vivian at once; Moreau and Whitcomb on a break NIGHT.leadGap loops after the first).
// Run: CASES=60 RULE=second KEEP=1 SCALES=1.2,1.25,1.15 OUT=/tmp/case.txt npx vitest run --config tools/sim/sim.config.ts tools/sim/case.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { FIGHT } from '../../src/data/tuning';
import { NEW_FACES, PAIRS } from '../../src/data/enemies';
import { FACES } from '../../src/data/faces';
import { NIGHT } from '../../src/data/night';
import { CARDS, LIE_MEMORIES } from '../../src/data/cards';
import { nextFloat, seedRng } from '../../src/engine/rng';
import type { CardInst } from '../../src/engine/types';
import { builtDeck, playFight } from './bot';
import { goalOf } from '../../src/engine/pacing';
import { RELIC, RELIC_N, RELICS } from '../../src/data/relics';
import { nextInt } from '../../src/engine/rng';
import { ruleSum } from '../../src/data/rules';
// CAP=1 (Dec 13 loop pacing): one suspect interrogation a night, the one the goal line names (a failed one still uses it);
// the rule ladder's fight changes on (late crews +Grit after 1:00 from loop 3, wary suspects +Composure from loop 4).
const CAP = process.env.CAP === '1';
// EX=1 (Dec 22): exhibits. Every third street win drops one, he buys one on about two nights in three from loop 2, and a boss
// leaves one on loops 3, 5 and 7. All are kept. TOUGH overrides NIGHT.relicTough (how much tougher each later loop is for it).
const EX = process.env.EX === '1', TOUGH = Number(process.env.TOUGH ?? NIGHT.relicTough);
const HELD: Record<number, [number, number]> = {};
const KOS = { n: 0 };

const CASES = Number(process.env.CASES ?? 60);
const WALK = Number(process.env.WALK ?? 30); // minutes walking between stops, on average (Dec 18: 10-minute lanes, 15-minute stops)
const SUS: Record<string, { clue: string; lies: string[] }> = {
  moreau: { clue: 'how-i-did-it', lies: ['small-lie', 'fake-alibi'] },
  vivian: { clue: 'why-i-did-it', lies: ['good-man'] },
  whitcomb: { clue: 'when-i-did-it', lies: ['smooth-lie'] },
};
// SETUP=1: the evidence shuffle's second set-up (Dec 13): Whitcomb holds the Means, Moreau the Opportunity (Vivian always the Motive).
const SETUP = Number(process.env.SETUP ?? 0), FIRST = 'vivian';
if (SETUP) { SUS.whitcomb!.clue = 'how-i-did-it'; SUS.moreau!.clue = 'when-i-did-it'; }
const WR: Record<string, [number, number]> = {};
// Dec 17: win rate by loop (street fights and suspects), printed under the main line.
const LW: Record<string, Record<number, [number, number]>> = {};
const OLD_STREET = ['dock-thug', 'pickpocket', 'knife-man', 'crooked-cop', 'corner-boys', 'hired-muscle', 'cop-and-thug'];
// NEWFOES=1 (Dec 13): the 3 new street enemies join the mix; from loop 4 the Tail (wary rule), from loop 5 one tonight card's enemy.
const NEWFOES = (process.env.NEWFOES ?? '0') !== '0';
const TONIGHT = ['vice-sergeant', 'cleaner', 'torch', 'collector'];
const oldStreet = (loop: number, seed: number): string[] => !NEWFOES ? OLD_STREET : [...OLD_STREET, 'washed-up-boxer', 'shutterbug', 'card-sharp', ...(loop >= 4 ? ['the-tail'] : []), ...(loop >= 5 ? [TONIGHT[(seed + loop) % TONIGHT.length]!, TONIGHT[(seed + loop) % TONIGHT.length]!] : [])];
// NEWFOES=2 (Dec 22): the real mix by loop (data/faces.ts): new faces, pairs, the Dec 13 pool and the older crews, 24 slots in a shuffled order.
const streetFor = (loop: number, seed: number): string[] => {
  if (process.env.NEWFOES !== '2') return oldStreet(loop, seed);
  const faces = NEW_FACES.filter((x) => loop >= x.from).map((x) => x.id), pct = FACES.share[Math.min(loop, FACES.share.length - 1)]!, pair = loop >= FACES.pairsFrom ? FACES.pairShare : 0;
  const out: string[] = [], put = (list: readonly string[], share: number): void => { for (let k = 0; k < Math.round(share * 0.24); k++) out.push(list[(seed + loop + k) % list.length]!); };
  put(faces, pct); put(PAIRS, pair); put(['washed-up-boxer', 'shutterbug', 'card-sharp'], 12);
  const rest = [...OLD_STREET, ...(loop >= 4 ? ['the-tail'] : []), ...(loop >= 5 ? [TONIGHT[(seed + loop) % TONIGHT.length]!] : [])];
  while (out.length < 24) out.push(rest[(seed + out.length) % rest.length]!);
  let r = seedRng(`mix/${seed}/${loop}`);
  for (let i = out.length - 1; i > 0; i--) { const [x, n] = nextFloat(r); r = n; const k = Math.floor(x * (i + 1)); [out[i], out[k]] = [out[k]!, out[i]!]; }
  return out;
};

interface Case { mems: Set<string>; kept: string[]; loops: number; won: boolean; fights: number; pinned: number; tries: number; ends: number; relics: string[]; streetWins: number }
function find(c: Case, kind: 'plain' | 'boss', seed: string): void {
  const left = RELICS.filter((r) => r.kind === kind && !c.relics.includes(r.id));
  if (!left.length) return;
  const id = left[nextInt(seedRng(seed), 0, left.length - 1)[0]]!.id;
  c.relics.push(id);
  if (id === 'desk-bell') for (let k = 0; k < RELIC_N.bell; k++) find(c, 'plain', `${seed}/${k}`);
}

function night(c: Case, loop: number, seed: number, rule: string, keep: boolean): void {
  let clock = 0, wins = 0, i = 0, kos = 0;
  if (EX) { const h = (HELD[loop] ??= [0, 0]); h[0] += c.relics.length; h[1]++; }
  // KO=old: the knockout as the bot had it before round 3 (60 minutes all told); otherwise 30 more than FIGHT.knockoutSleep and a Wound in the deck for the rest of the night
  const koOld = process.env.KO === 'old';
  const accusedAtStart = ['how-i-did-it', 'why-i-did-it', 'when-i-did-it'].every((m) => c.mems.has(m));
  const deck = (): CardInst[] => {
    const [d] = builtDeck(seedRng(`${seed}/${loop}/${wins}`), wins, Math.floor(wins / 3), 'mixed');
    const out = [...d]; let uid = 900;
    for (const id of keep ? c.kept : []) out.push({ uid: uid++, id });
    for (const id of EX ? c.relics : []) if (RELIC[id]!.curse) out.push({ uid: uid++, id: RELIC[id]!.curse! });
    for (let k = 0; k < kos; k++) out.push({ uid: 980 + k, id: 'wound' });
    return out;
  };
  const fight = (enc: string): ReturnType<typeof playFight> | null => {
    if (clock >= NIGHT.minutes) return null;
    clock += WALK;
    // the three clue cards come to the table for his old self (as the game's memories do)
    const d = enc === 'old-self-denial' ? [...deck(), ...['how-i-did-it', 'why-i-did-it', 'when-i-did-it'].map((id, k) => ({ uid: 950 + k, id }))] : deck();
    const run = { loop, tonight: undefined };
    const late = CAP && !SUS[enc] && enc !== 'shaw' && !enc.startsWith('old-self') && clock >= 180 ? ruleSum(run, 'lateGrit') : 0;
    const wary = CAP && SUS[enc] && [...c.mems].some((m) => m === SUS[enc]!.clue || m.startsWith(`lead-${enc}-`)) ? ruleSum(run, 'waryComposure') : 0;
    const r = playFight({ encounter: enc, deck: d, seed: seed * 1000 + loop * 50 + i++, loop, ...(EX ? { relics: c.relics, tough: TOUGH * (loop - 1) } : {}), ...(late + wary ? { extra: { hp: late + wary } } : {}) });
    clock += r.minutes + (r.outcome === 'knockedOut' ? (koOld ? 60 : 30 + FIGHT.knockoutSleep - (EX && c.relics.includes('hotel-key') ? RELIC_N.hotelMinutes : 0)) : 0);
    if (r.outcome === 'knockedOut' && !koOld && FIGHT.knockoutWound) kos++;
    if (r.outcome === 'knockedOut') KOS.n++;
    c.fights++;
    if (r.outcome === 'won') wins++;
    return clock <= NIGHT.minutes ? r : null;
  };
  // the plan: street fights between the suspects still holding a clue; after 3:15 the ending path if the accusation stands
  let want = Object.keys(SUS).filter((s) => !c.mems.has(SUS[s]!.clue));
  if (CAP) {
    const leads: Record<string, number> = {};
    for (const m of c.mems) if (m.startsWith('lead-')) { const [, who, l] = m.split('-'); leads[who!] = Math.min(leads[who!] ?? 99, Number(l)); }
    const g = goalOf({ loop, memories: [...c.mems], leads, clues: { set: SETUP } }, 0);
    const ripe = g.who && (g.who === 'vivian' || leads[g.who] === undefined || leads[g.who]! + Number(process.env.GAP ?? NIGHT.leadGap) <= loop);
    want = ripe ? [g.who!] : [];
    // LADDER=1 (simplify, Dec 17): loop 1 is Moreau's night only (the other suspects come out on loop 2).
    if (process.env.LADDER === '1' && loop === 1) want = want.includes('moreau') || !want.length ? ['moreau'] : ['moreau'];
  }
  const plan: string[] = [];
  const STREET = streetFor(loop, seed);
  let st = (seed + loop) % STREET.length;
  for (const s of want) { plan.push(STREET[st++ % STREET.length]!, s); }
  while (plan.length < 7) plan.push(STREET[st++ % STREET.length]!);
  for (const enc of plan) {
    if (clock > 5 * 60 + 15 && (accusedAtStart || ['how-i-did-it', 'why-i-did-it', 'when-i-did-it'].every((m) => c.mems.has(m)))) break;
    const r = fight(enc);
    if (!r) return;
    { const k = SUS[enc] ? 'suspects' : 'street'; LW[k] ??= {}; const b = (LW[k]![loop] ??= [0, 0]); b[1]++; if (r.outcome === 'won') b[0]++; }
    if (EX && !SUS[enc] && r.outcome === 'won' && ++c.streetWins % RELIC_N.dropEvery === 0) find(c, 'plain', `d${seed}/${c.streetWins}`);
    if (EX && i === 3) { if (loop >= 2 && (seed + loop) % 3) find(c, 'plain', `s${seed}/${loop}`); if (loop === 3 || loop === 5 || loop === 7) find(c, 'boss', `b${seed}/${loop}`); }
    if (SUS[enc]) { WR[enc] ??= [0, 0]; WR[enc]![1]++; if (r.outcome === 'won') WR[enc]![0]++; }
    if (SUS[enc] && r.outcome === 'won') {
      const s = SUS[enc]!, held = s.lies.some((l) => c.mems.has(LIE_MEMORIES[l]!));
      for (const l of r.honestLies) if (LIE_MEMORIES[l]) c.mems.add(LIE_MEMORIES[l]!);
      const before = c.mems.has('lead-' + enc + '-' + (loop - 1)) || [...c.mems].some((m) => m.startsWith('lead-' + enc + '-') && m !== 'lead-' + enc + '-' + loop);
      const gap2 = [...c.mems].some((m) => m.startsWith('lead-' + enc + '-') && Number(m.split('-').pop()) <= loop - Number(process.env.GAP ?? NIGHT.leadGap));
      if (rule === 'now' || (rule === 'second' && held) || (rule === 'twice' && before) || (rule === 'easy2' && (enc === FIRST || before)) || (rule === 'gap2' && (enc === FIRST || (process.env.LEADS ? !process.env.LEADS.split(',').includes(enc) : SUS[enc]!.clue !== 'how-i-did-it') || gap2))) c.mems.add(s.clue);
      else c.mems.add('lead-' + enc + '-' + loop);
    }
  }
  if (!['how-i-did-it', 'why-i-did-it', 'when-i-did-it'].every((m) => c.mems.has(m))) { remember(c, keep); return; }
  if (!c.pinned) c.pinned = loop;
  c.tries++;
  // the precinct after 3:15: Shaw, then his old self (Denial at the table, then Anger)
  clock = Math.max(clock, 5 * 60 + 15);
  for (const enc of ['shaw', 'old-self-denial', 'old-self-anger']) {
    const r = fight(enc);
    if (r) { WR[enc] ??= [0, 0]; WR[enc]![1]++; if (r.outcome === 'won') WR[enc]![0]++; }
    if (!r || r.outcome !== 'won') { remember(c, keep); return; }
  }
  c.won = true; c.ends++;
}
/** At dawn: one card of a grown deck remembered (the bot keeps the best by its rough value), up to 3. */
function remember(c: Case, keep: boolean): void {
  if (!keep) return;
  const pick = ['haymaker', 'breaking-point', 'rhythm', 'get-mean', 'second-take', 'cheap-shot', 'twice-told'].find((id) => CARDS[id] && !c.kept.includes(id));
  if (!pick) return;
  c.kept.push(pick); if (c.kept.length > 3) c.kept.shift();
}

function run(rule: string, keep: boolean) {
  if (process.env.LIMIT) (NIGHT as { loopLimit: number }).loopLimit = Number(process.env.LIMIT);
  if (process.env.GAP) (NIGHT as { leadGap: number }).leadGap = Number(process.env.GAP);
  let won = 0, loopsWon = 0, fights = 0, pinned = 0, pinLoops = 0, tries = 0, ends = 0; const pinBy = Array(NIGHT.loopLimit + 1).fill(0); const byLoop = Array(NIGHT.loopLimit + 1).fill(0);
  for (let k = 0; k < CASES; k++) {
    const c: Case = { mems: new Set(), kept: [], loops: 0, won: false, fights: 0, pinned: 0, tries: 0, ends: 0, relics: [], streetWins: 0 };
    for (let loop = 1; loop <= NIGHT.loopLimit && !c.won; loop++) { c.loops = loop; night(c, loop, k, rule, keep); }
    fights += c.fights; if (c.pinned) { pinned++; pinLoops += c.pinned; pinBy[c.pinned]++; } tries += c.tries; ends += c.ends;
    if (c.won) { won++; loopsWon += c.loops; byLoop[c.loops]++; }
  }
  return { win: won / CASES, loops: won ? loopsWon / won : 0, fights: fights / CASES, byLoop, pin: pinned / CASES, pinLoop: pinned ? pinLoops / pinned : 0, pinBy, endWin: tries ? ends / tries : 0 };
}

test('case report', () => {
  const env = process.env.SCALES?.split(',').map(Number);
  const orig = { gritScale: FIGHT.gritScale, composureScale: FIGHT.composureScale, hitScale: FIGHT.hitScale };
  if (env) Object.assign(FIGHT as Record<string, unknown>, { gritScale: env[0], composureScale: env[1], hitScale: env[2] });
  const rule = process.env.RULE ?? 'now', keep = process.env.KEEP === '1';
  const r = run(rule, keep);
  const line = `PINNED ${(r.pin * 100).toFixed(0)}% by loop 7, on loop ${r.pinLoop.toFixed(2)} on average (pinned on loop 1..7: ${r.pinBy.slice(1).join(' ')}); ending won ${(r.endWin * 100).toFixed(0)}% of tries. ` + `rule ${rule.padEnd(6)} keep ${keep ? 'yes' : 'no '} scales ${FIGHT.gritScale}/${FIGHT.composureScale}/${FIGHT.hitScale}: solved ${(r.win * 100).toFixed(0)}% of ${CASES}, in ${r.loops.toFixed(2)} loops on average, ${r.fights.toFixed(1)} fights a case. Solved on loop 1..7: ${r.byLoop.slice(1).join(' ')}`;
  Object.assign(FIGHT as Record<string, unknown>, orig);
  writeFileSync(process.env.OUT ?? '/tmp/case.txt', line + ` | KO ${process.env.KO ?? 'new'}, knockouts ${(KOS.n / CASES).toFixed(2)} a case | suspect wins ${Object.entries(WR).map(([k, [w, t]]) => `${k} ${w}/${t}`).join(', ')}\n` + Object.entries(LW).map(([k, by]) => `  ${k} win % by loop: ${Object.entries(by).map(([l, [w, t]]) => `L${l} ${Math.round((100 * w) / t)}% (${t})`).join(' ')}\n`).join('') + (EX ? `  exhibits held at 10:00 by loop (tough ${TOUGH}): ${Object.entries(HELD).map(([l, [w, t]]) => `L${l} ${(w / t).toFixed(1)}`).join(' ')}\n` : ''), { flag: 'a' });
});
