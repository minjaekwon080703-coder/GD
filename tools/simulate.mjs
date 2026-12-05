// Balance check: plays the three-night demo with the bot at a few hand speeds.
//   npm run sim
import { newGame, won } from '../src/core/game.js';
import { playDemo } from './bot.mjs';

for (const handSpeed of [1.5, 2.5, 4]) {
  for (const seed of [1, 2, 3]) {
    const game = newGame(seed);
    const nights = playDemo(game, { handSpeed });
    const rows = nights.map((n) =>
      `N${n.night}: served ${n.served} (fit ${n.fitCount}), missed full ${n.missedLineFull} / stock ${n.missedNoStock}, ` +
      `profit ${won(n.profit)}, money ${won(n.moneyAfterShift)}${n.bought ? `, bought ${n.bought}` : ''}`);
    console.log(`hand ${handSpeed}s, seed ${seed} → memory ${game.memoryResult}\n  ${rows.join('\n  ')}`);
  }
}
