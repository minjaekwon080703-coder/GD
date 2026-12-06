// Rule tests for noir-deck (Prototype 1). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadNoir } from '../tools/noir-load.mjs';
import { botRun } from '../tools/noir-bot.mjs';

const { data, R } = loadNoir();

// --- helpers: set up exact situations ------------------------------------
function freshRun(seed = 1, tweak) {
  const d = JSON.parse(JSON.stringify(data));
  if (tweak) tweak(d);
  return R.newRun(d, seed);
}
let uidCounter = 10000;
function setHand(run, ids) {
  run.fight.hand = ids.map((id) => ({ uid: uidCounter++, id }));
  return run.fight.hand;
}
function play(run, id) {
  const c = run.fight.hand.find((x) => x.id === id);
  assert.ok(c, `${id} should be in hand`);
  const r = R.playCard(run, c.uid);
  assert.ok(r.ok, r.why);
}
function setMove(run, moveId) { run.fight.enemy.nextMove = moveId; run.fight.enemy.cancelled = false; }
function toInterrogation(run) {
  run.fight.enemy.hp = 1;
  setHand(run, ['jab']);
  play(run, 'jab');
  assert.equal(run.screen, 'reward');
  R.skipReward(run);
  assert.equal(run.screen, 'fight');
  assert.equal(run.fight.kind, 'interrogation');
}

// --- the basics ------------------------------------------------------------
test('data.js passes its own checks', () => {
  assert.doesNotThrow(() => R.checkData(data));
});

test('a run starts in the street fight with 12 cards, 90 minutes, 3 Nerve and 5 cards in hand', () => {
  const run = freshRun();
  assert.equal(run.deck.length, 12);
  assert.equal(run.time, 90);
  assert.equal(run.screen, 'fight');
  assert.equal(run.fight.kind, 'street');
  assert.equal(run.fight.enemy.hp, 40);
  assert.equal(run.fight.nerve, 3);
  assert.equal(run.fight.hand.length, 5);
  assert.ok(run.fight.enemy.nextMove, 'the first enemy move is shown before you play');
});

test('Jab deals 6 Grit and costs 1 Nerve; Matchbook and Lean in are greyed out in the street', () => {
  const run = freshRun();
  setHand(run, ['jab', 'matchbook', 'lean_in', 'wound']);
  play(run, 'jab');
  assert.equal(run.fight.enemy.hp, 34);
  assert.equal(run.fight.nerve, 2);
  for (const id of ['matchbook', 'lean_in', 'wound']) {
    const c = run.fight.hand.find((x) => x.id === id);
    assert.equal(R.cardView(run, c).playable, false, id);
    assert.equal(R.playCard(run, c.uid).ok, false, id);
  }
});

test("you can't play more than your Nerve allows", () => {
  const run = freshRun();
  setHand(run, ['jab', 'jab', 'jab', 'keep_cool']);
  play(run, 'jab'); play(run, 'jab'); play(run, 'jab');
  const kc = run.fight.hand.find((x) => x.id === 'keep_cool');
  assert.equal(R.playCard(run, kc.uid).why, 'Not enough Nerve.');
});

test('Calm prevents minutes from the enemy and resets each turn', () => {
  const run = freshRun();
  setMove(run, 'heavy_swing');
  setHand(run, ['keep_cool', 'keep_cool']);
  play(run, 'keep_cool');
  R.endTurn(run);
  assert.equal(run.time, 90 - (14 - 6));
  assert.equal(run.fight.calm, 0);
});

test('Heavy swing puts a Wound in the discard pile, and it stays for the interrogation', () => {
  const run = freshRun();
  setMove(run, 'heavy_swing');
  setHand(run, []);
  R.endTurn(run);
  assert.equal(run.deck.filter((c) => c.id === 'wound').length, 1);
  assert.ok(run.fight.discard.some((c) => c.id === 'wound') || run.fight.hand.some((c) => c.id === 'wound'));
  toInterrogation(run);
  const all = [...run.fight.draw, ...run.fight.hand, ...run.fight.discard];
  assert.equal(all.filter((c) => c.id === 'wound').length, 1);
  assert.equal(run.time, 90 - 14, 'lost minutes carry over too');
});

test('Grab locks one playable card in the next hand', () => {
  const run = freshRun();
  setMove(run, 'grab');
  setHand(run, []);
  R.endTurn(run);
  const locked = run.fight.hand.find((c) => c.uid === run.fight.lockedUid);
  assert.ok(locked, 'a card is locked');
  assert.notEqual(data.cards[locked.id].use, 'none', 'never a junk card');
  assert.notEqual(data.cards[locked.id].use, 'interrogation', 'never an already-greyed card');
  assert.equal(R.playCard(run, locked.uid).ok, false);
});

test('Lean on him deals 10, costs 0, and adds hidden Guilt (never in the log)', () => {
  const run = freshRun();
  setHand(run, ['lean_on_him']);
  play(run, 'lean_on_him');
  assert.equal(run.fight.enemy.hp, 30);
  assert.equal(run.fight.nerve, 3);
  assert.equal(run.guilt, 1);
  assert.ok(!run.log.some((l) => /guilt/i.test(l.text)));
  assert.ok(!R.cardText(data, 'lean_on_him').match(/guilt/i));
});

// --- Echo ------------------------------------------------------------------
test('Deja vu replays the last non-Echo card at the start of next turn, for free', () => {
  const run = freshRun();
  setMove(run, 'swing');
  setHand(run, ['jab', 'deja_vu']);
  play(run, 'jab');
  play(run, 'deja_vu');
  assert.equal(run.fight.enemy.hp, 34);
  R.endTurn(run);
  assert.equal(run.fight.enemy.hp, 28, 'Jab happened again');
  assert.equal(run.fight.nerve, 3, 'the replay was free');
});

test('Deja vu played first still replays the card played after it that turn', () => {
  const run = freshRun();
  setMove(run, 'swing');
  setHand(run, ['deja_vu', 'keep_cool']);
  play(run, 'deja_vu');
  play(run, 'keep_cool');
  R.endTurn(run);
  assert.equal(run.fight.calm, 6, 'Keep cool replayed after Calm reset');
});

test('Twice-told played first in a turn reaches back to the previous turn', () => {
  const run = freshRun(1, (d) => d.startingDeck.push(['twice_told', 1]));
  setMove(run, 'swing');
  setHand(run, ['jab']);
  play(run, 'jab');
  R.endTurn(run);
  const before = run.fight.enemy.hp;
  setHand(run, ['twice_told']);
  play(run, 'twice_told');
  assert.equal(run.fight.enemy.hp, before - 6);
});

test('Twice-told with nothing to copy just says so', () => {
  const run = freshRun(1, (d) => d.startingDeck.push(['twice_told', 1]));
  setHand(run, ['twice_told']);
  play(run, 'twice_told');
  assert.equal(run.fight.enemy.hp, 40);
  assert.ok(run.log.some((l) => l.text === 'Nothing to echo.'));
});

// --- the interrogation --------------------------------------------------------
test('Matchbook catches a shown Fake alibi: cancels it and deals 4 + 8', () => {
  const run = freshRun();
  toInterrogation(run);
  setMove(run, 'fake_alibi');
  setHand(run, ['matchbook']);
  play(run, 'matchbook');
  assert.equal(run.fight.enemy.hp, 45 - 12);
  R.endTurn(run);
  assert.equal(run.fight.enemy.shield, 0, 'the alibi never went up');
});

test('A standing alibi blocks 10 damage; Matchbook breaks it without the bonus', () => {
  const run = freshRun();
  toInterrogation(run);
  setMove(run, 'fake_alibi');
  setHand(run, []);
  R.endTurn(run);
  assert.equal(run.fight.enemy.shield, 10);
  setHand(run, ['lean_in', 'matchbook']);
  play(run, 'lean_in');
  assert.equal(run.fight.enemy.hp, 45, 'Lean in fully blocked');
  assert.equal(run.fight.enemy.shield, 4);
  play(run, 'matchbook');
  assert.equal(run.fight.enemy.shield, 0);
  assert.equal(run.fight.enemy.hp, 41, 'just the normal 4');
});

test('Street cards are greyed out in the interrogation', () => {
  const run = freshRun();
  toInterrogation(run);
  setHand(run, ['jab', 'lean_in', 'keep_cool']);
  const v = (id) => R.cardView(run, run.fight.hand.find((c) => c.id === id));
  assert.equal(v('jab').usable, false);
  assert.equal(v('lean_in').usable, true);
  assert.equal(v('keep_cool').usable, true);
});

test('Push back adds a Doubt; Stall costs 10 minutes', () => {
  const run = freshRun();
  toInterrogation(run);
  setMove(run, 'push_back');
  setHand(run, []);
  R.endTurn(run);
  assert.equal(run.deck.filter((c) => c.id === 'doubt').length, 1);
  setMove(run, 'stall');
  setHand(run, []);
  const t = run.time;
  R.endTurn(run);
  assert.equal(run.time, t - 10);
});

test('The lawyer gives you exactly 4 more turns, then Felix walks', () => {
  const run = freshRun();
  toInterrogation(run);
  setMove(run, 'lawyer');
  setHand(run, []);
  R.endTurn(run);
  for (let i = 0; i < 3; i++) {
    assert.equal(run.screen, 'fight', `turn ${i + 1} after the lawyer call`);
    setMove(run, i % 2 ? 'stall' : 'push_back');
    run.time = 90;
    setHand(run, []);
    R.endTurn(run);
  }
  assert.equal(run.screen, 'fight', 'still the 4th turn');
  assert.equal(run.fight.enemy.countdown, 1);
  setHand(run, []);
  R.endTurn(run);
  assert.equal(run.screen, 'lost');
  assert.equal(run.result.reason, 'lawyer');
});

test('Breaking Felix wins the run', () => {
  const run = freshRun();
  toInterrogation(run);
  run.fight.enemy.hp = 5;
  setHand(run, ['lean_in']);
  play(run, 'lean_in');
  assert.equal(run.screen, 'won');
});

test('Running out of minutes loses the run (dawn)', () => {
  const run = freshRun();
  run.time = 5;
  setMove(run, 'swing');
  setHand(run, []);
  R.endTurn(run);
  assert.equal(run.time, 0);
  assert.equal(run.screen, 'lost');
  assert.equal(run.result.reason, 'dawn');
});

// --- enemy move picking --------------------------------------------------------
test('Enemies never repeat a move twice in a row, and ask for a lawyer at most once', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const run = freshRun(seed);
    toInterrogation(run);
    let prev = null, lawyers = 0;
    for (let t = 0; t < 12 && run.screen === 'fight'; t++) {
      const m = run.fight.enemy.nextMove;
      assert.notEqual(m, prev);
      if (m === 'lawyer') lawyers++;
      prev = m;
      run.time = 90;
      run.fight.enemy.countdown = null; // keep the fight going to test picking
      setHand(run, []);
      R.endTurn(run);
    }
    assert.ok(lawyers <= 1, `seed ${seed}: lawyer asked ${lawyers} times`);
  }
});

// --- whole runs ------------------------------------------------------------
test('Reward offers 3 different cards from the pool; picking one adds it to the deck', () => {
  const run = freshRun(7);
  run.fight.enemy.hp = 1;
  setHand(run, ['jab']);
  play(run, 'jab');
  assert.equal(run.reward.choices.length, 3);
  assert.equal(new Set(run.reward.choices).size, 3);
  const chosen = run.reward.choices[1];
  R.pickReward(run, 1);
  assert.ok(run.deck.some((c) => c.id === chosen));
  assert.equal(run.deck.length, 13);
});

test('Hundreds of full runs by a random bot and a greedy bot all finish without errors', () => {
  for (const mode of ['random', 'greedy']) {
    for (let seed = 1; seed <= 300; seed++) {
      const run = botRun(R, data, seed, mode);
      assert.ok(['won', 'lost'].includes(run.screen), `${mode} seed ${seed} ended on ${run.screen}`);
      assert.ok(run.time >= 0);
    }
  }
});
