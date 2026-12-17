// Dec 13: the 8 new enemies vs the old street pool, same bot, same decks. Minutes lost and wins.
import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, playFight } from './bot';

it('new enemies vs old', () => {
  const ids = ['dock-thug', 'hired-muscle', 'pickpocket', 'knife-man', 'crooked-cop', 'corner-boys', 'washed-up-boxer', 'shutterbug', 'card-sharp', 'the-tail', 'vice-sergeant', 'cleaner', 'torch', 'collector'];
  const out: string[] = [];
  for (const [loop, adds] of [[1, 2], [3, 6], [5, 10]] as const) {
    out.push(`loop ${loop}`);
    for (const id of ids) {
      let lost = 0, won = 0, reward = 0, turns = 0; const N = 300;
      for (let i = 0; i < N; i++) {
        const [deck] = builtDeck(seedRng(`d${loop}/${i}`), adds, Math.floor(adds / 2), 'mixed');
        const r = playFight({ encounter: id, deck, seed: i, loop, late: i % 2 === 1 });
        lost += r.minutesLost; turns += r.turns; if (r.outcome === 'won') won++; if (r.reward) reward++;
      }
      out.push(`  ${id.padEnd(16)} lost ${(lost / N).toFixed(1).padStart(5)} min  turns ${(turns / N).toFixed(2)}  won ${(100 * won / N).toFixed(0).padStart(3)}%  reward ${(100 * reward / N).toFixed(0).padStart(3)}%`);
    }
  }
  writeFileSync('tools/sim/fight-types-sim.txt', out.join('\n') + '\n');
  console.log(out.join('\n'));
}, 600000);
