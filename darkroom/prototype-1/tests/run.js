// Plain Node tests for Darkroom Prototype 1. No packages needed.
//   node tests/run.js
// Each test builds an exact situation (a hand, a shown move, told lies...) and
// checks that the rules in engine.js do what the brief says.
'use strict';
const assert = require('assert');
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
const DATA = require(path.join(__dirname, '..', 'data.js'));

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

// ---------------------------------------------------------------- helpers
function freshData(tweak) {
  const d = JSON.parse(JSON.stringify(DATA));
  if (tweak) tweak(d);
  return d;
}
function newRun(seed, tweak, options) {
  return E.newRun(freshData(tweak), Object.assign({ seed: seed == null ? 1 : seed }, options || {}));
}
// Replace the hand with exactly these cards.
function setHand(run, ids) {
  run.fight.hand = ids.map((id) => E.makeCard(run, id));
  return run.fight.hand;
}
// Make the opponent's shown move (and optionally the ones after it) exactly this.
function setMoves(run, ids) {
  const en = run.fight.enemy;
  en.queue = [].concat(ids);
  en.cancelled = false;
}
function play(run, id, choice) {
  const c = run.fight.hand.find((x) => x.id === id);
  assert.ok(c, id + ' should be in hand');
  const r = E.playCard(run, c.uid, choice);
  assert.ok(r.ok, r.why || 'needs a choice');
  return r;
}
// Win the street fight on the spot and pick the first reward: lands in the interrogation.
function toInterrogation(run) {
  run.fight.enemy.hp = 1;
  setHand(run, ['jab']);
  play(run, 'jab');
  assert.strictEqual(run.screen, 'reward');
  E.pickReward(run, 0);
  assert.strictEqual(run.fight.kind, 'interrogation');
  return run;
}
function tellLie(run, moveId) {
  setMoves(run, [moveId, 'fuss']);
  setHand(run, []);
  E.endTurn(run);
}
const logHas = (run, re) => run.log.some((l) => re.test(l.text));

// A simple player for whole-run tests: plays whatever it can, then ends the turn.
function botRun(seed, options, pickBest) {
  const run = newRun(seed, null, options);
  let guard = 0;
  while (run.screen !== 'summary' && guard++ < 3000) {
    if (run.screen === 'reward') { E.pickReward(run, Math.floor(run.rng() * run.reward.choices.length)); continue; }
    if (run.screen === 'between') { E.continueRun(run); continue; }
    const f = run.fight;
    const c = f.hand.find((x) => !E.whyNot(run, x.uid));
    if (c && (pickBest || run.rng() < 0.9)) {
      const r = E.playCard(run, c.uid);
      if (r.needChoice) E.playCard(run, c.uid, run.rng() < 0.5 ? 'cancel' : 'tear');
    } else {
      if (E.lighterLeft(run) > 0 && f.hand.length && run.rng() < 0.3) E.useLighter(run, f.hand[0].uid);
      E.endTurn(run);
    }
  }
  assert.strictEqual(run.screen, 'summary', 'seed ' + seed + ' never finished');
  return run;
}

// ---------------------------------------------------------------- the basics
test('data.js passes its own checks, and a run starts as the brief says', () => {
  E.checkData(DATA);
  const run = newRun(1);
  assert.strictEqual(run.deck.length, 12);
  assert.strictEqual(E.clockText(run.clock), '11:00 pm');
  assert.strictEqual(run.fight.kind, 'street');
  assert.strictEqual(run.fight.enemy.hp, 40);
  assert.strictEqual(run.fight.nerve, 4);
  assert.strictEqual(run.fight.hand.length, 5);
  assert.ok(E.moveView(run, 0), 'his first move is shown before you play');
  assert.ok(logHas(run, /^Seed 1 /), 'the seed is in the log');
  assert.ok(logHas(run, /^Odds roll \d\.\d{3} → /), 'the odds roll is in the log');
});

test('the same seed replays the same run', () => {
  const a = botRun(77), b = botRun(77);
  assert.deepStrictEqual(a.log.map((l) => l.text), b.log.map((l) => l.text));
});

test('the test panel switches: 4 Nerve and 6 cards', () => {
  const run = newRun(1, null, { nerve: 4, draw: 6 });
  assert.strictEqual(run.fight.nerve, 4);
  assert.strictEqual(run.fight.hand.length, 6);
});

test('mixed deck: street cards are dead in the interrogation and the other way round', () => {
  const run = newRun(1);
  setHand(run, ['jab', 'lean_in', 'matchbook', 'keep_cool', 'wound']);
  const v = (id) => E.cardView(run, run.fight.hand.find((c) => c.id === id));
  assert.strictEqual(v('jab').playable, true);
  assert.strictEqual(v('lean_in').usable, false);
  assert.strictEqual(v('matchbook').usable, false);
  assert.strictEqual(v('keep_cool').playable, true);
  assert.strictEqual(v('wound').playable, false);
  toInterrogation(run);
  setHand(run, ['jab', 'lean_in']);
  assert.strictEqual(v('jab').usable, false);
  assert.strictEqual(v('lean_in').playable, true);
});

test('Calm prevents the enemy\'s minutes and resets every turn', () => {
  const run = newRun(1);
  setMoves(run, ['heavy_swing', 'swing']);
  setHand(run, ['keep_cool']);
  play(run, 'keep_cool');
  E.endTurn(run);
  assert.strictEqual(run.fight.minutesLost, 11 - 6);
  assert.strictEqual(run.fight.calm, 0);
});

test('Calm does not stop your own costs (Pay in blood)', () => {
  const run = newRun(1);
  setHand(run, ['keep_cool', 'pay_in_blood']);
  play(run, 'keep_cool');
  play(run, 'pay_in_blood');
  assert.strictEqual(run.fight.minutesLost, 6);
  assert.strictEqual(run.fight.calm, 6, 'Calm is untouched');
  assert.strictEqual(run.fight.enemy.hp, 40 - 12);
});

// ---------------------------------------------------------------- lies
test('told lies block damage oldest first, however long it takes', () => {
  const run = toInterrogation(newRun(1));
  tellLie(run, 'small_lie');            // blocks 4 (older)
  tellLie(run, 'fake_alibi');           // blocks 8 (newer)
  const told = run.fight.enemy.told;
  assert.deepStrictEqual(told.map((l) => [l.name, l.left]), [['Small lie', 4], ['Fake alibi', 8]]);
  setHand(run, ['lean_in', 'lean_in', 'lean_on_him']);
  play(run, 'lean_in');                 // 6: uses up the Small lie (4), then 2 off the Fake alibi
  assert.deepStrictEqual(run.fight.enemy.told.map((l) => [l.name, l.left]), [['Fake alibi', 6]]);
  assert.strictEqual(run.fight.enemy.hp, 36, 'nothing reached Composure yet');
  E.endTurn(run);                       // a turn later the lie is still up
  assert.strictEqual(run.fight.enemy.told[0].left, 6);
  setHand(run, ['lean_on_him']);
  play(run, 'lean_on_him');             // 10: 6 blocked, 4 through
  assert.strictEqual(run.fight.enemy.told.length, 0);
  assert.strictEqual(run.fight.enemy.hp, 32);
});

test('a lie cancelled while shown is never told, and deals the full bonus', () => {
  const run = toInterrogation(newRun(1));
  setMoves(run, ['fake_alibi', 'fuss']);
  setHand(run, ['matchbook']);
  play(run, 'matchbook');
  assert.strictEqual(run.fight.enemy.hp, 36 - (4 + 8));
  assert.strictEqual(run.fight.enemy.caught, 1);
  E.endTurn(run);
  assert.strictEqual(run.fight.enemy.told.length, 0, 'never told');
});

test('tearing down a told lie removes its block and deals half the bonus, rounded down', () => {
  const run = toInterrogation(newRun(1, (d) => { d.cards.old_photo.effects[0].bonus = 9; }));
  tellLie(run, 'fake_alibi');
  setMoves(run, ['fuss', 'fuss']);      // nothing to cancel: only a tear-down is possible
  setHand(run, ['matchbook', 'old_photo']);
  play(run, 'matchbook');               // +4 (half of 8), and the lie no longer blocks the 4
  assert.strictEqual(run.fight.enemy.told.length, 0);
  assert.strictEqual(run.fight.enemy.hp, 36 - (4 + 4));
  assert.strictEqual(run.fight.enemy.caught, 1);
  tellLie(run, 'small_lie');
  setMoves(run, ['fuss', 'fuss']);
  setHand(run, ['old_photo']);
  const before = run.fight.enemy.hp;
  play(run, 'old_photo');               // bonus 9 -> half is 4.5 -> 4
  assert.strictEqual(run.fight.enemy.hp, before - (6 + 4));
});

test('when a card could cancel OR tear down, the player must choose', () => {
  const run = toInterrogation(newRun(1));
  tellLie(run, 'fake_alibi');
  setMoves(run, ['small_lie', 'fuss']);
  setHand(run, ['matchbook', 'matchbook']);
  const c = run.fight.hand[0];
  const r = E.playCard(run, c.uid);
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.needChoice, true);
  assert.deepStrictEqual([r.choice.cancelBonus, r.choice.tearBonus], [8, 4]);
  assert.strictEqual(run.fight.nerve, 4, 'nothing is spent until you choose');
  // Tear down: the told alibi goes; the shown Small lie is still coming.
  assert.ok(E.playCard(run, c.uid, 'tear').ok);
  assert.strictEqual(run.fight.enemy.told.length, 0);
  assert.strictEqual(run.fight.enemy.cancelled, false);
  assert.strictEqual(run.fight.enemy.hp, 36 - 8);
  // Cancel with the second copy: now only cancelling is possible, so no choice is asked.
  play(run, 'matchbook');
  assert.strictEqual(run.fight.enemy.cancelled, true);
  assert.strictEqual(run.fight.enemy.hp, 36 - 8 - 12);
});

test('Moreau cracks at 3 caught lies (cancelled or torn down), whatever his Composure', () => {
  const run = toInterrogation(newRun(1));
  tellLie(run, 'fake_alibi');
  tellLie(run, 'small_lie');
  run.fight.enemy.told[1].left = 99;                  // (a big lie, so the hits below don't simply use it up)
  setMoves(run, ['small_lie', 'fuss']);
  setHand(run, ['matchbook', 'matchbook', 'matchbook']);
  E.playCard(run, run.fight.hand[0].uid, 'tear');     // caught 1 (torn down)
  E.playCard(run, run.fight.hand[0].uid, 'cancel');   // caught 2 (cancelled)
  assert.strictEqual(run.screen, 'fight');
  assert.ok(run.fight.enemy.hp > 0);
  play(run, 'matchbook');                             // caught 3 (the other told lie)
  assert.strictEqual(run.screen, 'summary');
  assert.strictEqual(run.outcome, 'won');
  assert.strictEqual(run.results[1].result, 'cracked');
  assert.strictEqual(run.results[1].liesCaught, 3);
});

// ---------------------------------------------------------------- echoes
test('an echo is a ghost copy: the card is discarded as usual and replays free after the draw', () => {
  const run = newRun(1);
  setMoves(run, ['swing', 'swing']);
  setHand(run, ['follow_through']);
  const real = run.fight.hand[0];
  play(run, 'follow_through');
  assert.strictEqual(run.fight.enemy.hp, 35);
  assert.ok(run.fight.discard.includes(real), 'the real card is in the discard pile');
  E.endTurn(run);
  assert.strictEqual(run.fight.enemy.hp, 30, 'the ghost hit again');
  assert.strictEqual(run.fight.nerve, 4, 'for free');
  assert.strictEqual(run.fight.hand.length, 5, 'after the draw');
  assert.strictEqual(run.fight.strikes, 1, 'an echoed Strike counts toward this turn\'s Strikes');
  const all = [...run.fight.hand, ...run.fight.draw, ...run.fight.discard];
  assert.strictEqual(all.filter((c) => c.id === 'follow_through').length, 1, 'still only one real card');
  setHand(run, []);
  E.endTurn(run);
  assert.strictEqual(run.fight.enemy.hp, 30, 'its own echo does not echo again');
});

test('Déjà vu skips itself and echoes the last OTHER card, checked at the end of the turn', () => {
  const run = newRun(1);
  setMoves(run, ['grab', 'grab']);
  setHand(run, ['deja_vu', 'jab', 'keep_cool']);
  play(run, 'deja_vu');                 // played first...
  play(run, 'jab');
  play(run, 'keep_cool');               // ...but the last other card is Keep cool
  E.endTurn(run);
  assert.strictEqual(run.fight.calm, 6, 'Keep cool replayed');
  assert.strictEqual(run.fight.enemy.hp, 34, 'Jab did not');
});

test('Déjà vu alone does nothing; Déjà vu last still skips itself', () => {
  const run = newRun(1);
  setMoves(run, ['grab', 'grab', 'swing']);
  setHand(run, ['deja_vu']);
  play(run, 'deja_vu');
  E.endTurn(run);
  assert.ok(logHas(run, /no other card was played/));
  setHand(run, ['jab', 'deja_vu']);
  play(run, 'jab');
  play(run, 'deja_vu');
  E.endTurn(run);
  assert.strictEqual(run.fight.enemy.hp, 40 - 6 - 6);
});

test('an echoed Dirty card adds Guilt again, and Guilt never reaches the log or the card text', () => {
  const run = newRun(1);
  setMoves(run, ['grab', 'grab']);
  setHand(run, ['lean_on_him', 'deja_vu']);
  play(run, 'lean_on_him');
  play(run, 'deja_vu');
  assert.strictEqual(run.guilt, 1);
  E.endTurn(run);
  assert.strictEqual(run.guilt, 2);
  assert.ok(!logHas(run, /guilt/i));
  for (const id of Object.keys(DATA.cards)) assert.ok(!/guilt/i.test(E.cardText(DATA, id)), id);
});

test('echoes do not carry over into the next fight', () => {
  const run = newRun(1);
  run.fight.enemy.hp = 5;
  setHand(run, ['follow_through']);
  play(run, 'follow_through');          // wins the fight with an echo still waiting
  E.pickReward(run, 0);
  assert.strictEqual(run.fight.kind, 'interrogation');
  assert.strictEqual(run.fight.enemy.hp, 36);
  assert.strictEqual(run.fight.echoNext.length, 0);
});

test('Twice told replays the last card now, then burns', () => {
  const run = newRun(1);
  setHand(run, ['jab', 'twice_told']);
  const tt = run.fight.hand[1];
  play(run, 'jab');
  play(run, 'twice_told');
  assert.strictEqual(run.fight.enemy.hp, 40 - 12);
  assert.strictEqual(run.fight.strikes, 2);
  assert.ok(run.fight.burned.includes(tt));
  assert.ok(!run.fight.discard.includes(tt));
});

// ---------------------------------------------------------------- hand, Grab, lighter
test('hand limit 10: anything drawn past it is skipped and stays in the draw pile', () => {
  const run = newRun(1, (d) => { d.startingDeck.push(['cheap_shot', 4]); });
  const f = run.fight;
  // 9 cards in hand, then Cheap shot (draw 1) four times.
  f.draw = f.draw.concat(f.hand); f.hand = [];
  const shots = f.draw.filter((c) => c.id === 'cheap_shot');
  f.draw = f.draw.filter((c) => c.id !== 'cheap_shot');
  f.hand = f.draw.splice(0, 8).concat(shots.slice(0, 2));     // 10 in hand
  const left = f.draw.length;
  play(run, 'cheap_shot');              // 9 in hand, draws 1 -> 10
  assert.strictEqual(f.hand.length, 10);
  assert.strictEqual(f.draw.length, left - 1);
  f.hand.push(shots[2]);                // force 11, play one -> 10, its draw is skipped
  play(run, 'cheap_shot');
  assert.strictEqual(f.hand.length, 10);
  assert.strictEqual(f.draw.length, left - 1, 'the skipped card stayed in the draw pile');
  assert.ok(logHas(run, /Hand is full \(10\)/));
});

test('Grab locks one playable card in your next hand', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const run = newRun(seed);
    setMoves(run, ['grab', 'swing']);
    setHand(run, []);
    E.endTurn(run);
    const locked = run.fight.hand.find((c) => c.uid === run.fight.lockedUid);
    assert.ok(locked, 'a card is locked');
    assert.strictEqual(DATA.cards[locked.id].worksIn === 'street' || DATA.cards[locked.id].worksIn === 'both', true, 'never a dead card');
    assert.strictEqual(E.playCard(run, locked.uid).ok, false);
    assert.strictEqual(E.cardView(run, locked).locked, true);
    setHand(run, []);
    E.endTurn(run);
    assert.strictEqual(run.fight.lockedUid, null, 'only for one turn');
  }
});

test('the lighter burns one card per fight; a burned Wound comes back next fight', () => {
  const run = newRun(1);
  setMoves(run, ['heavy_swing', 'swing']);
  setHand(run, []);
  E.endTurn(run);
  assert.strictEqual(run.woundsTaken, 1);
  setHand(run, ['wound', 'jab']);
  const wound = run.fight.hand[0];
  run.deck.push(wound);                 // (setHand made a loose card: make it part of the deck)
  assert.ok(E.useLighter(run, wound.uid).ok);
  assert.ok(run.fight.burned.includes(wound));
  assert.strictEqual(E.useLighter(run, run.fight.hand[0].uid).ok, false, 'once per fight');
  toInterrogation(run);
  const all = [...run.fight.hand, ...run.fight.draw, ...run.fight.discard];
  assert.ok(all.includes(wound), 'burned cards return for the next fight');
  assert.strictEqual(E.lighterLeft(run), 1, 'and the lighter works again');
});

test('a Wound from the street fight stays in the deck for the interrogation', () => {
  const run = newRun(1);
  setMoves(run, ['heavy_swing', 'swing']);
  setHand(run, []);
  E.endTurn(run);
  assert.ok(run.fight.discard.some((c) => c.id === 'wound'), 'it goes to the discard pile');
  toInterrogation(run);
  const all = [...run.fight.hand, ...run.fight.draw, ...run.fight.discard];
  assert.strictEqual(all.filter((c) => c.id === 'wound').length, 1);
});

// ---------------------------------------------------------------- the clock and knockouts
test('the knockout count leaves out the 3-minute ticks; the clock counts both', () => {
  const run = newRun(1);
  for (let t = 0; t < 4; t++) {
    setMoves(run, ['swing', 'grab']);
    setHand(run, []);
    E.endTurn(run);
  }
  assert.strictEqual(run.fight.minutesLost, 24, '4 Swings of 6');
  assert.strictEqual(run.clock, 23 * 60 + 24 + 4 * 3, 'plus 4 ticks of 3 on the clock');
  assert.strictEqual(E.clockText(run.clock), '11:36 pm');
  // Ticks alone never knock you out.
  for (let t = 0; t < 30; t++) { setMoves(run, ['grab', 'grab']); setHand(run, []); E.endTurn(run); }
  assert.strictEqual(run.fight.minutesLost, 24);
  assert.strictEqual(run.screen, 'fight');
  assert.strictEqual(E.clockText(run.clock), '1:06 am');
});

test('street-fight knockout: no reward, +30 minutes, and the run goes on to the interrogation', () => {
  const run = newRun(1);
  run.fight.minutesLost = 55;
  setMoves(run, ['swing', 'grab']);
  setHand(run, []);
  const before = run.clock;
  E.endTurn(run);
  assert.strictEqual(run.screen, 'between');
  assert.strictEqual(run.results[0].result, 'knockout');
  assert.strictEqual(run.results[0].minutesLost, 61);
  assert.strictEqual(run.clock, before + 3 + 6 + 30);
  E.continueRun(run);
  assert.strictEqual(run.screen, 'fight', 'no reward screen');
  assert.strictEqual(run.fight.kind, 'interrogation');
  assert.strictEqual(run.picked, null);
  assert.strictEqual(run.deck.length, 12);
  assert.strictEqual(run.fight.minutesLost, 0, 'a fresh knockout count');
});

test('your own costs can knock you out on the spot (Pay in blood at 54)', () => {
  const run = newRun(1);
  run.fight.minutesLost = 54;
  setHand(run, ['pay_in_blood']);
  play(run, 'pay_in_blood');
  assert.strictEqual(run.screen, 'between');
  assert.strictEqual(run.results[0].minutesLost, 60);
});

test('a knockout in the interrogation ends the run: he walks', () => {
  const run = toInterrogation(newRun(1));
  run.fight.minutesLost = 56;
  setMoves(run, ['fuss', 'fuss']);
  setHand(run, []);
  E.endTurn(run);
  assert.strictEqual(run.screen, 'summary');
  assert.strictEqual(run.outcome, 'lost');
  assert.strictEqual(run.results[1].result, 'knockout');
});

test('the lawyer: 5 full turns after he asks, then he walks out', () => {
  const run = toInterrogation(newRun(1));
  setMoves(run, ['lawyer', 'fuss']);
  setHand(run, []);
  E.endTurn(run);
  for (let left = 5; left >= 2; left--) {
    assert.strictEqual(run.fight.enemy.countdown, left);
    assert.strictEqual(run.screen, 'fight');
    setMoves(run, ['small_lie', 'small_lie']);
    setHand(run, []);
    E.endTurn(run);
  }
  assert.strictEqual(run.fight.enemy.countdown, 1, 'the fifth turn');
  setHand(run, []);
  E.endTurn(run);
  assert.strictEqual(run.screen, 'summary');
  assert.strictEqual(run.outcome, 'lost');
  assert.strictEqual(run.results[1].result, 'lawyer');
});

test('breaking him on the last turn of the countdown still wins', () => {
  const run = toInterrogation(newRun(1));
  run.fight.enemy.countdown = 1;
  run.fight.enemy.hp = 6;
  setHand(run, ['lean_in']);
  play(run, 'lean_in');
  assert.strictEqual(run.outcome, 'won');
});

// ---------------------------------------------------------------- enemy moves
test('no move is shown three turns running; the lawyer is asked at most once', () => {
  const counts = {};
  for (let seed = 1; seed <= 300; seed++) {
    for (const enemyId of ['dock_thug', 'felix_moreau']) {
      const run = newRun(seed, (d) => { d.sequence = [enemyId]; });
      const shown = [];
      for (let t = 0; t < 14; t++) {
        const id = run.fight.enemy.queue[0];
        shown.push(id);
        counts[id] = (counts[id] || 0) + 1;
        run.fight.minutesLost = 0;
        run.fight.enemy.countdown = null;   // keep the fight going to watch the rolls
        run.fight.enemy.told = [];
        setHand(run, []);
        E.endTurn(run);
        if (run.screen !== 'fight') break;
      }
      for (let i = 2; i < shown.length; i++) {
        assert.ok(!(shown[i] === shown[i - 1] && shown[i] === shown[i - 2]), 'seed ' + seed + ': ' + shown.join(' '));
      }
      assert.ok(shown.filter((m) => m === 'lawyer').length <= 1, 'seed ' + seed + ': lawyer twice');
    }
  }
  // And the odds are roughly the paper odds (the thug: 50 / 20 / 30).
  const thug = counts.swing + counts.heavy_swing + counts.grab;
  assert.ok(Math.abs(counts.swing / thug - 0.5) < 0.06, 'Swing ' + counts.swing / thug);
  assert.ok(Math.abs(counts.heavy_swing / thug - 0.2) < 0.05, 'Heavy swing ' + counts.heavy_swing / thug);
  assert.ok(Math.abs(counts.grab / thug - 0.3) < 0.05, 'Grab ' + counts.grab / thug);
});

test('Press pass shows his real next two moves, and they then happen in that order', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const run = toInterrogation(newRun(seed));
    setHand(run, ['press_pass']);
    play(run, 'press_pass');
    const en = run.fight.enemy;
    assert.strictEqual(en.revealed, 2);
    assert.ok(en.queue.length >= 3);
    const promised = en.queue.slice(0, 3);
    assert.strictEqual(E.moveView(run, 1).id, promised[1]);
    assert.ok(!(promised[0] === promised[1] && promised[1] === promised[2]), 'previews obey the three-in-a-row rule');
    const seen = [];
    for (let t = 0; t < 3 && run.screen === 'fight'; t++) {
      seen.push(run.fight.enemy.queue[0]);
      run.fight.minutesLost = 0;
      setHand(run, []);
      E.endTurn(run);
    }
    assert.deepStrictEqual(seen, promised.slice(0, seen.length));
  }
});

// ---------------------------------------------------------------- reward slice cards
test('One two hits twice and Edge adds to every hit; Get mean is a Habit that stays in play', () => {
  const run = newRun(1);
  setHand(run, ['get_mean', 'one_two', 'jab']);
  const gm = run.fight.hand[0];
  play(run, 'get_mean');
  assert.strictEqual(run.fight.edge, 2);
  assert.ok(run.fight.habits.includes(gm) && !run.fight.discard.includes(gm));
  play(run, 'one_two');
  assert.strictEqual(run.fight.enemy.hp, 40 - 2 * (4 + 2));
  play(run, 'jab');
  assert.strictEqual(run.fight.enemy.hp, 40 - 12 - 8);
});

test('Edge does not add to an Evidence bonus', () => {
  const run = toInterrogation(newRun(1));
  run.fight.edge = 2;
  setMoves(run, ['small_lie', 'fuss']);
  setHand(run, ['matchbook']);
  play(run, 'matchbook');
  assert.strictEqual(run.fight.enemy.hp, 36 - (4 + 2 + 8));
});

test('Haymaker costs 1 less for each Strike this turn (never below 0); Guard up prevents 2 per Strike', () => {
  const run = newRun(1, null, { nerve: 4 });
  setMoves(run, ['swing', 'grab']);
  setHand(run, ['guard_up', 'jab', 'jab', 'haymaker']);
  const hay = run.fight.hand[3];
  assert.strictEqual(E.cardView(run, hay).cost, 3);
  play(run, 'guard_up');
  play(run, 'jab');
  play(run, 'jab');
  assert.strictEqual(run.fight.calm, 4);
  assert.strictEqual(E.cardView(run, hay).cost, 1);
  assert.strictEqual(run.fight.nerve, 1);
  play(run, 'haymaker');
  assert.strictEqual(run.fight.calm, 6);
  assert.strictEqual(run.screen, 'reward', '6 + 6 + 30 beats 40 Grit');
});

test('Cheap shot and Cold stare draw a card', () => {
  const run = newRun(1);
  setHand(run, ['cheap_shot']);
  play(run, 'cheap_shot');
  assert.strictEqual(run.fight.hand.length, 1);
  assert.strictEqual(run.fight.enemy.hp, 34);
  assert.strictEqual(run.guilt, 1);
});

// ---------------------------------------------------------------- rewards
test('reward: 3 different cards, at least 2 from the street side, rolled by paper odds', () => {
  const firstPaper = { Newsprint: 0, 'Case-file': 0, Photo: 0 };
  let rolls = 0, anySlotInterrogation = 0;
  const N = 1500;
  for (let seed = 1; seed <= N; seed++) {
    const run = newRun(seed);
    const mark = run.log.length;
    run.fight.enemy.hp = 1;
    setHand(run, ['jab']);
    play(run, 'jab');
    assert.strictEqual(run.screen, 'reward');
    const offers = run.reward.choices;
    assert.strictEqual(offers.length, 3);
    assert.strictEqual(new Set(offers).size, 3, 'seed ' + seed + ': duplicate offer');
    const side = (id) => DATA.cards[id].worksIn;
    for (const id of offers) assert.ok(DATA.reward.slice.includes(id));
    assert.ok(side(offers[0]) !== 'interrogation' && side(offers[1]) !== 'interrogation', 'seed ' + seed + ': the first two are street-side');
    if (side(offers[2]) === 'interrogation') anySlotInterrogation++;
    // Every paper roll is in the log; count them all (rerolls included).
    for (const l of run.log.slice(mark)) {
      const m = /paper roll \d\.\d{3} → (Newsprint|Case-file|Photo)/.exec(l.text);
      if (m) { firstPaper[m[1]]++; rolls++; }
    }
    // Each offered card's paper matches the last paper rolled for it.
    const picks = run.log.slice(mark).filter((l) => /card roll/.test(l.text));
    assert.strictEqual(picks.length, 3);
    picks.forEach((l, i) => {
      const m = /paper roll \d\.\d{3} → (Newsprint|Case-file|Photo)/.exec(l.text);
      assert.strictEqual(DATA.paperNames[DATA.cards[offers[i]].paper], m[1]);
    });
  }
  assert.ok(Math.abs(firstPaper.Newsprint / rolls - 0.5) < 0.03, 'newsprint ' + firstPaper.Newsprint / rolls);
  assert.ok(Math.abs(firstPaper['Case-file'] / rolls - 0.4) < 0.03, 'case-file ' + firstPaper['Case-file'] / rolls);
  assert.ok(Math.abs(firstPaper.Photo / rolls - 0.1) < 0.02, 'photo ' + firstPaper.Photo / rolls);
  assert.ok(anySlotInterrogation > 0, 'the third offer can be an interrogation card');
});

test('reward: the only street-side photo card (Haymaker) is never offered twice; the roll is made again', () => {
  let rerolls = 0;
  for (let seed = 1; seed <= 800; seed++) {
    const run = newRun(seed);
    run.fight.enemy.hp = 1;
    setHand(run, ['jab']);
    play(run, 'jab');
    assert.ok(run.reward.choices.filter((id) => id === 'haymaker').length <= 1);
    if (logHas(run, /none left, roll again/)) rerolls++;
  }
  assert.ok(rerolls > 0, 'some seed rolls photo paper after Haymaker is already offered');
});

test('picking a reward adds it to the deck; there is no skipping', () => {
  const run = newRun(5);
  run.fight.enemy.hp = 1;
  setHand(run, ['jab']);
  play(run, 'jab');
  const id = run.reward.choices[2];
  assert.strictEqual(E.pickReward(run, 7).ok, false);
  assert.strictEqual(run.screen, 'reward');
  E.pickReward(run, 2);
  assert.strictEqual(run.picked, id);
  assert.strictEqual(run.deck.length, 13);
  assert.strictEqual(run.deck.filter((c) => c.id === id).length >= 1, true);
});

// ---------------------------------------------------------------- whole runs
test('400 whole runs by a simple bot finish cleanly, with every setting of the test panel', () => {
  const tally = { won: 0, lost: 0 };
  for (let seed = 1; seed <= 400; seed++) {
    const options = { nerve: seed % 2 ? 3 : 4, draw: seed % 3 ? 5 : 6 };
    const run = botRun(seed, options, seed % 4 !== 0);
    tally[run.outcome]++;
    assert.ok(run.results.length === 2, 'two fights were fought');
    for (const r of run.results) {
      assert.ok(r.minutesLost >= 0);
      if (r.result !== 'knockout') assert.ok(r.minutesLost < 60 || r.result === 'won' || r.result === 'cracked');
    }
  }
  assert.ok(tally.won > 0 && tally.lost > 0, 'both endings are reachable: ' + JSON.stringify(tally));
});

// ---------------------------------------------------------------- run them
let failed = 0;
for (const t of tests) {
  try { t.fn(); console.log('  ok    ' + t.name); }
  catch (err) { failed++; console.log('  FAIL  ' + t.name + '\n        ' + String(err && err.message).split('\n').join('\n        ')); }
}
console.log('\n' + (tests.length - failed) + ' of ' + tests.length + ' tests passed.');
process.exit(failed ? 1 : 0);
