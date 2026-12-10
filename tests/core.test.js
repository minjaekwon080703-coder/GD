import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newGame, availableDishes, toggleMenu, adjustOrder, prepCost, startShift, finishShift,
  buyShopItem, shopItems, nextNight, clockLabel, crowdAt,
} from '../src/core/game.js';
import {
  tickShift, pickIngredient, cookBowl, serveBurner, refillPot, clearBowl, shiftIngredientsShown,
} from '../src/core/shift.js';
import {
  memoryActive, memoryAdvance, memoryPick, memoryServe, memoryClues, memoryRestart,
} from '../src/core/memory.js';
import { DISHES, LINE_CAP, COOK_MINUTES, TIP_FIT, TIP_OTHER, NURSE } from '../src/core/data.js';
import { playShift, playDemo } from '../tools/bot.mjs';

function build(game, dish) {
  clearBowl(game);
  for (const ing of DISHES[dish].build) pickIngredient(game, ing);
}

test('night 1 starts in prep with the four starting dishes on the menu', () => {
  const g = newGame(1);
  assert.equal(g.phase, 'prep');
  assert.deepEqual([...g.menu].sort(), ['eomuktang', 'janchi', 'ramyeon', 'tteokbokki']);
  assert.deepEqual([...availableDishes(g)].sort(), [...g.menu].sort());
});

test('the clock and the crowds follow the plan', () => {
  assert.equal(clockLabel(0), '밤 10:00');
  assert.equal(clockLabel(120), '밤 12:00');
  assert.equal(clockLabel(210), '새벽 1:30');
  assert.equal(clockLabel(360), '새벽 4:00');
  assert.equal(crowdAt(0).id, 'dinner');
  assert.equal(crowdAt(119).id, 'dinner');
  assert.equal(crowdAt(120).id, 'concert');
  assert.equal(crowdAt(210).id, 'shift');
  assert.equal(crowdAt(330).id, 'jogger');
  assert.equal(crowdAt(360).id, 'jogger');
});

test('the menu holds at most four dishes and at least one', () => {
  const g = newGame(1);
  g.unlocked.push('oi');
  assert.equal(toggleMenu(g, 'bibim'), false, 'full board');
  assert.equal(toggleMenu(g, 'janchi'), true);
  assert.equal(toggleMenu(g, 'bibim'), true);
  for (const id of ['bibim', 'ramyeon', 'eomuktang']) toggleMenu(g, id);
  assert.deepEqual(g.menu, ['tteokbokki']);
  assert.equal(toggleMenu(g, 'tteokbokki'), false, 'keeps the last dish');
});

test('prep shopping cannot spend more than you have', () => {
  const g = newGame(1);
  g.prepOrder = {};
  g.money = 3000;
  assert.equal(adjustOrder(g, 'tteok', 1), true);   // 5 × 400 = 2000
  assert.equal(adjustOrder(g, 'tteok', 1), false);  // would be 4000
  assert.equal(prepCost(g), 2000);
  assert.equal(adjustOrder(g, 'tteok', -1), true);
  assert.equal(prepCost(g), 0);
});

test('starting the shift pays for the stock', () => {
  const g = newGame(1);
  const cost = prepCost(g);
  const before = g.money;
  assert.ok(cost > 0);
  startShift(g, 42);
  assert.equal(g.money, before - cost);
  assert.equal(g.phase, 'shift');
});

test('bowls need all three steps, a menu dish and a free burner', () => {
  const g = newGame(1);
  startShift(g, 42);
  pickIngredient(g, 'tteok');
  assert.equal(cookBowl(g).ok, false);
  pickIngredient(g, 'myeolchi');
  pickIngredient(g, 'egg');
  assert.match(cookBowl(g).reason, /메뉴에 없는/);
  build(g, 'tteokbokki');
  const tteok = g.stock.tteok;
  assert.equal(cookBowl(g).ok, true);
  assert.equal(g.stock.tteok, tteok - 1);
  build(g, 'ramyeon');
  assert.match(cookBowl(g).reason, /화구/);
});

test('clicking an ingredient again takes it back out of the bowl', () => {
  const g = newGame(1);
  startShift(g, 42);
  pickIngredient(g, 'tteok');
  pickIngredient(g, 'tteok');
  assert.equal(g.shift.bowl.base, null);
});

test('broth dishes use the pot, which refills over time', () => {
  const g = newGame(1);
  startShift(g, 42);
  const s = g.shift;
  s.pot.ladles = 1;
  build(g, 'eomuktang');
  assert.equal(cookBowl(g).ok, true);
  assert.equal(s.pot.ladles, 0);
  s.burners[0] = null;
  build(g, 'eomuktang');
  assert.match(cookBowl(g).reason, /육수/);
  assert.equal(refillPot(g), true);
  tickShift(g, 10);
  assert.equal(s.pot.ladles, s.pot.cap);
});

test('serving pays the price plus a bigger tip when the dish fits the crowd', () => {
  const g = newGame(1);
  startShift(g, 42);
  const s = g.shift;
  s.line.push({ id: 900, crowd: 'dinner', order: 'tteokbokki', fits: true });
  s.line.push({ id: 901, crowd: 'dinner', order: 'eomuktang', fits: false });
  build(g, 'eomuktang');
  cookBowl(g);
  assert.equal(serveBurner(g, 0).ok, false, 'still cooking');
  tickShift(g, COOK_MINUTES);
  const before = g.money;
  const r = serveBurner(g, 0);
  assert.equal(r.customer.id, 901, 'goes to whoever ordered it, not just the front');
  assert.equal(g.money - before, DISHES.eomuktang.price + TIP_OTHER);
  build(g, 'tteokbokki');
  cookBowl(g);
  tickShift(g, COOK_MINUTES);
  const r2 = serveBurner(g, 0);
  assert.equal(r2.tip, TIP_FIT);
});

test('a bowl nobody ordered becomes a staff snack', () => {
  const g = newGame(1);
  startShift(g, 42);
  g.shift.line = [];
  build(g, 'janchi');
  cookBowl(g);
  tickShift(g, COOK_MINUTES);
  // passers-by may have arrived during those minutes; clear them again
  g.shift.line = [];
  assert.equal(serveBurner(g, 0).snack, true);
  assert.equal(g.shift.snacks, 1);
});

test('nobody ever leaves the line; a full line just turns passers-by away', () => {
  const g = newGame(7);
  startShift(g, 7);
  const seen = new Set();
  for (let t = 0; t < 360; t += 1) {
    tickShift(g, 1);
    for (const c of g.shift.line) seen.add(c.id);
    for (const id of seen) assert.ok(g.shift.line.some((c) => c.id === id), `customer ${id} left`);
    assert.ok(g.shift.line.filter((c) => !c.nurse).length <= LINE_CAP);
  }
  assert.ok(g.shift.missed.lineFull > 0);
  assert.equal(g.shift.closed, false, 'the shift waits for the last customer');
});

test('night 1: the nurse orders 어묵탕 around 2am', () => {
  const g = newGame(3);
  startShift(g, 3);
  tickShift(g, NURSE.arriveAt + 0.5);
  const nurse = g.shift.line.find((c) => c.nurse);
  assert.ok(nurse);
  assert.equal(nurse.order, 'eomuktang');
});

test('night 2: she lingers after eating and tells you her name', () => {
  const g = newGame(3);
  g.night = 2;
  startShift(g, 3);
  tickShift(g, NURSE.arriveAt + 0.5);
  g.shift.line = g.shift.line.filter((c) => c.nurse);
  build(g, 'eomuktang');
  cookBowl(g);
  g.shift.paused = true; // keep passers-by out while we check
  g.shift.burners[0].left = 0;
  serveBurner(g, 0);
  assert.equal(g.shift.nurse.state, 'seated');
  assert.equal(g.nurseKnown, true);
});

function toMemory(seed = 5) {
  const g = newGame(seed);
  g.night = 3;
  startShift(g, seed);
  tickShift(g, NURSE.arriveAt + 0.5);
  g.shift.line = g.shift.line.filter((c) => c.nurse);
  tickShift(g, 0.1);
  assert.equal(memoryActive(g), true);
  while (g.shift.memory.stage === 'intro') memoryAdvance(g);
  return g;
}

test('night 3 memory order: she teaches 반죽 and gives clues one at a time', () => {
  const g = toMemory();
  assert.equal(g.knowsBanjuk, true);
  assert.ok(shiftIngredientsShown(g).base.includes('banjuk'));
  assert.equal(memoryClues(g).length, 1);
  assert.equal(memoryPick(g, 'myeolchi'), false, 'base comes first');
  memoryPick(g, 'banjuk');
  assert.equal(memoryClues(g).length, 2);
  memoryPick(g, 'myeolchi');
  assert.equal(memoryClues(g).length, 3);
  memoryPick(g, 'hobak');
  const clock = g.shift.clock;
  tickShift(g, 30);
  assert.equal(g.shift.clock, clock, 'the clock waits for her');
  assert.equal(memoryServe(g), true);
  assert.equal(g.memoryResult, 'correct');
  assert.equal(memoryServe(g), false, 'one try');
  while (memoryActive(g)) memoryAdvance(g);
  assert.equal(g.shift.nurse.state, 'gone');
  assert.ok(!g.shift.line.some((c) => c.nurse));
});

test('a wrong memory try gets a smile, and you can start the bowl over before serving', () => {
  const g = toMemory();
  memoryPick(g, 'myeon');
  memoryRestart(g);
  assert.equal(g.shift.memory.picks.length, 0);
  assert.equal(memoryClues(g).length, 2, 'clues already given stay');
  for (const id of ['myeon', 'myeolchi', 'hobak']) memoryPick(g, id);
  memoryServe(g);
  assert.equal(g.memoryResult, 'wrong');
});

test('반죽 stays out of the normal counter', () => {
  const g = toMemory();
  while (memoryActive(g)) {
    if (g.shift.memory.stage === 'cook') memoryPick(g, ['banjuk', 'myeolchi', 'hobak'][g.shift.memory.picks.length]);
    else if (g.shift.memory.stage === 'ready') memoryServe(g);
    else memoryAdvance(g);
  }
  assert.ok(!shiftIngredientsShown(g).base.includes('banjuk'));
});

test('dawn: buying 오이 unlocks 비빔국수 for the next menu', () => {
  const g = newGame(1);
  startShift(g, 1);
  playShift(g);
  assert.equal(g.phase, 'dawn');
  g.money = 1e6;
  assert.equal(buyShopItem(g, 'oi'), true);
  assert.ok(shopItems(g).find((i) => i.id === 'oi').picked, 'picked this dawn');
  nextNight(g);
  assert.equal(g.night, 2);
  assert.ok(availableDishes(g).includes('bibim'));
  assert.equal(g.menu.length, 4, 'the menu now needs a choice');
});

test('dawn: one pick per dawn; picking another swaps it with a refund', () => {
  const g = newGame(1);
  startShift(g, 1);
  playShift(g);
  g.money = 1e6;
  assert.equal(buyShopItem(g, 'oi'), true);
  assert.equal(g.money, 1e6 - 110000);
  assert.equal(buyShopItem(g, 'burner2'), true, 'switching is allowed');
  assert.equal(g.money, 1e6 - 150000);
  assert.equal(g.upgrades.burner2, true);
  assert.ok(!g.unlocked.includes('oi'), '오이 was handed back');
  assert.equal(buyShopItem(g, 'burner2'), true, 'picking it again puts it back');
  assert.equal(g.money, 1e6);
  assert.equal(g.upgrades.burner2, false);
  assert.equal(buyShopItem(g, 'kkochi'), true);
  assert.ok(g.unlocked.includes('ganjang') && g.unlocked.includes('kkae'));
  nextNight(g);
  assert.ok(availableDishes(g).includes('tteokkochi'));
  startShift(g, 2);
  playShift(g);
  assert.equal(shopItems(g).find((i) => i.id === 'kkochi').owned, true, 'last dawn\'s pick stays');
  assert.equal(g.dawnPick, null);
});

test('finishing early is refused; the shift ends only after 4am and the last customer', () => {
  const g = newGame(1);
  startShift(g, 1);
  assert.equal(finishShift(g), false);
});

test('the whole three-night demo plays through to the ending', () => {
  const g = newGame(11);
  const nights = playDemo(g);
  assert.equal(nights.length, 3);
  assert.equal(g.phase, 'ending');
  assert.equal(g.memoryResult, 'correct');
  for (const n of nights) assert.ok(n.served > 20, `night ${n.night} served ${n.served}`);
});

test('shop is closed after night 3', () => {
  const g = newGame(11);
  g.night = 3;
  startShift(g, 11);
  playShift(g);
  assert.deepEqual(shopItems(g), []);
  nextNight(g);
  assert.equal(g.phase, 'ending');
});
