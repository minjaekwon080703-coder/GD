// A simple "greedy" player for noir-deck, used by the tests and the balance sim.
// Each turn it plays whichever playable card looks best right now, then ends the turn.
// It is not smart, so its win rate is a rough floor for how hard the game is.

function incomingMinutes(run) {
  const f = run.fight;
  if (f.enemy.cancelled) return 0;
  const move = run.data.enemies[f.enemyId].moves[f.enemy.nextMove];
  return move.effects.filter((e) => e.do === 'loseTime').reduce((s, e) => s + e.amount, 0);
}

function value(run, id) {
  const f = run.fight;
  const d = run.data.cards[id];
  const move = run.data.enemies[f.enemyId].moves[f.enemy.nextMove];
  let v = 0;
  for (const e of d.effects) {
    if (e.do === 'damage') v += e.amount;
    if (e.do === 'calm') v += Math.min(e.amount, Math.max(0, incomingMinutes(run) - f.calm)) * 1.2;
    if (e.do === 'draw') v += 3 * e.amount;
    if (e.do === 'evidence' && move.lie === e.tag && !f.enemy.cancelled) v += 100;
    if (e.do === 'echoNow' && f.lastPlayed) v += value(run, f.lastPlayed);
    if (e.do === 'echoNextTurn' && f.lastPlayed) v += 5;
  }
  return v;
}

export function botTurn(R, run, mode = 'greedy') {
  let guard = 0;
  while (run.screen === 'fight' && guard++ < 50) {
    const f = run.fight;
    const playable = f.hand.filter((c) => !R.whyNot(run, c.uid));
    if (!playable.length) break;
    let pick;
    if (mode === 'random') {
      if (run.rng() < 0.15) break;
      pick = playable[Math.floor(run.rng() * playable.length)];
    } else {
      const scored = playable
        .map((c) => ({ c, v: value(run, c.id) / Math.max(run.data.cards[c.id].cost, 0.5) }))
        .filter((s) => s.v > 0)
        .sort((a, b) => b.v - a.v);
      if (!scored.length) break;
      pick = scored[0].c;
    }
    R.playCard(run, pick.uid);
  }
  if (run.screen === 'fight') R.endTurn(run);
}

export function botRun(R, data, seed, mode = 'greedy') {
  const run = R.newRun(data, seed);
  let guard = 0;
  while (run.screen !== 'won' && run.screen !== 'lost' && guard++ < 1000) {
    if (run.screen === 'reward') {
      const i = mode === 'random' ? Math.floor(run.rng() * run.reward.choices.length) : 0;
      R.pickReward(run, i);
    } else botTurn(R, run, mode);
  }
  return run;
}
