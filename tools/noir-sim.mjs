// Plays many noir-deck runs with a simple bot and prints how they went.
//   npm run noir-sim          (1000 runs)
//   npm run noir-sim -- 5000  (5000 runs)
// Use it after changing numbers in noir-deck/data.js to see if the game got easier or harder.
import { loadNoir } from './noir-load.mjs';
import { botRun } from './noir-bot.mjs';

const N = Number(process.argv[2]) || 1000;
const { data, R } = loadNoir();
const out = { won: 0, dawn: 0, lawyer: 0, diedInStreet: 0 };
let minutesLeftOnWin = 0, turns = 0, guilt = 0;
for (let seed = 1; seed <= N; seed++) {
  const run = botRun(R, data, seed);
  turns += run.stats.turns;
  guilt += run.guilt;
  if (run.screen === 'won') { out.won++; minutesLeftOnWin += run.time; }
  else {
    out[run.result.reason]++;
    if (run.fight.kind === 'street') out.diedInStreet++;
  }
}
const pct = (n) => (100 * n / N).toFixed(1) + '%';
console.log(`${N} runs by the greedy bot`);
console.log(`  won:                 ${pct(out.won)}`);
console.log(`  lost to dawn:        ${pct(out.dawn)}  (of which in the street fight: ${pct(out.diedInStreet)})`);
console.log(`  lost to the lawyer:  ${pct(out.lawyer)}`);
console.log(`  minutes left on a win (average): ${(minutesLeftOnWin / Math.max(out.won, 1)).toFixed(1)}`);
console.log(`  turns per run (average):         ${(turns / N).toFixed(1)}`);
console.log(`  hidden guilt per run (average):  ${(guilt / N).toFixed(2)}`);
