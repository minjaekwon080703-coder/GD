// One shift, 10pm → 4am. Passers-by join the line, you build bowls by hand,
// cook them on the burners and hand them over. Pure rules: no DOM, no drawing.
import {
  INGREDIENTS, DISHES, STEPS, SHIFT_MINUTES, LINE_CAP, COOK_MINUTES, POT_CAP, BIG_POT_CAP,
  POT_REFILL_MINUTES, LANTERN_MULT, TIP_FIT, TIP_OTHER, FIT_WEIGHT, RUSH_PRICE_MULT, NURSE,
} from './data.js';
import { makeRng } from './rng.js';
import { crowdAt } from './time.js';
import { startMemory, memoryActive } from './memory.js';

export function createShift(game, seed) {
  const rng = makeRng(seed);
  const shift = {
    rng,
    clock: 0,
    paused: false,
    closed: false,           // 4am passed and the last customer has eaten
    line: [],
    nextId: 1,
    nextArrival: 0,
    bowl: { base: null, sauce: null, topping: null },
    burners: Array.from({ length: game.upgrades.burner2 ? 2 : 1 }, () => null),
    pot: { cap: game.upgrades.bigPot ? BIG_POT_CAP : POT_CAP, ladles: 0, refillLeft: 0 },
    nurse: { state: 'pending', lingerStart: 0 },   // pending → inLine → seated → gone
    memory: null,
    events: [],
    served: 0, fitCount: 0, sales: 0, tips: 0, rushCost: 0, snacks: 0, stockCost: 0,
    missed: { lineFull: 0, noStock: 0 },
  };
  shift.pot.ladles = shift.pot.cap;
  shift.nextArrival = rng.exp(arrivalRate(game, 0));
  return shift;
}

function arrivalRate(game, minute) {
  const perMinute = crowdAt(minute).rate / 60;
  return perMinute * (game.upgrades.lantern ? LANTERN_MULT : 1);
}

function emit(shift, ev) {
  shift.events.push({ ...ev, at: shift.clock });
}

export function drainEvents(game) {
  const s = game.shift;
  if (!s) return [];
  const evs = s.events;
  s.events = [];
  return evs;
}

// ---------- the clock ----------

export function tickShift(game, dt) {
  const s = game.shift;
  if (!s || s.paused || s.closed || memoryActive(game)) return;

  s.clock += dt;

  // passers-by
  if (s.clock < SHIFT_MINUTES) {
    s.nextArrival -= dt;
    while (s.nextArrival <= 0) {
      tryArrival(game);
      s.nextArrival += s.rng.exp(arrivalRate(game, s.clock));
    }
  }

  // the nurse comes with the 2am crowd and never counts against the line cap
  if (s.nurse.state === 'pending' && s.clock >= NURSE.arriveAt) nurseArrives(game);
  if (s.nurse.state === 'seated' && s.clock - s.nurse.lingerStart >= NURSE.lingerMinutes) {
    s.nurse.state = 'gone';
    emit(s, { type: 'nurseLeaves' });
  }

  // burners
  for (const b of s.burners) if (b && b.left > 0) b.left = Math.max(0, b.left - dt);

  // broth pot
  if (s.pot.refillLeft > 0) {
    s.pot.refillLeft = Math.max(0, s.pot.refillLeft - dt);
    if (s.pot.refillLeft === 0) {
      s.pot.ladles = s.pot.cap;
      emit(s, { type: 'potReady' });
    }
  }

  // memory order starts when she reaches the front of the line on night 3
  if (game.night === 3 && s.line[0]?.nurse && !s.memory) startMemory(game);

  if (s.clock >= SHIFT_MINUTES) {
    s.clock = Math.min(s.clock, SHIFT_MINUTES);
    if (s.line.length === 0 && !s.memory?.active) closeShift(game);
  }
}

function closeShift(game) {
  const s = game.shift;
  for (let i = 0; i < s.burners.length; i++) {
    if (s.burners[i]) { s.snacks += 1; s.burners[i] = null; }
  }
  if (s.nurse.state === 'seated') s.nurse.state = 'gone';
  s.closed = true;
  emit(s, { type: 'closed' });
}

// ---------- customers ----------

// Ingredients still free once the people already in line are accounted for.
export function freeStock(game) {
  const s = game.shift;
  const free = { ...game.stock };
  const pending = {};
  for (const c of s.line) if (c.order && DISHES[c.order]) pending[c.order] = (pending[c.order] || 0) + 1;
  for (const b of s.burners) if (b) pending[b.dish] = (pending[b.dish] || 0) - 1;
  for (const [dish, n] of Object.entries(pending)) {
    if (n <= 0) continue;
    for (const ing of DISHES[dish].build) free[ing] -= n;
  }
  return free;
}

function makeable(game, free) {
  return game.menu.filter((id) => DISHES[id].build.every((ing) => free[ing] >= 1));
}

function tryArrival(game) {
  const s = game.shift;
  const regulars = s.line.filter((c) => !c.nurse).length;
  if (regulars >= LINE_CAP) { s.missed.lineFull += 1; return; }
  const crowd = crowdAt(s.clock);
  const options = makeable(game, freeStock(game));
  if (options.length === 0) { s.missed.noStock += 1; return; }
  const order = s.rng.pickWeighted(options, (id) => (DISHES[id].tags.includes(crowd.wants) ? FIT_WEIGHT : 1));
  const customer = {
    id: s.nextId++,
    crowd: crowd.id,
    variant: s.rng.int(2),
    order,
    fits: DISHES[order].tags.includes(crowd.wants),
    arrivedAt: s.clock,
  };
  s.line.push(customer);
  emit(s, { type: 'arrive', id: customer.id });
}

function nurseArrives(game) {
  const s = game.shift;
  const crowd = crowdAt(s.clock);
  let order;
  if (game.night === 3) {
    order = 'memory';
  } else {
    const options = makeable(game, freeStock(game));
    const soups = options.filter((id) => DISHES[id].tags.includes('soup'));
    order = options.includes('eomuktang') ? 'eomuktang' : (soups[0] ?? options[0]);
  }
  if (!order) {
    // nothing she could eat tonight; she nods hello and goes on to her shift
    s.nurse.state = 'gone';
    emit(s, { type: 'say', who: 'nurse', text: '오늘은 그냥 인사만 하고 갈게요.' });
    return;
  }
  s.nurse.state = 'inLine';
  s.line.push({
    id: s.nextId++, crowd: crowd.id, variant: 0, nurse: true, order,
    fits: order !== 'memory' && DISHES[order].tags.includes(crowd.wants), arrivedAt: s.clock,
  });
  const lines = NURSE.lines[game.night];
  if (lines?.order) emit(s, { type: 'say', who: 'nurse', text: lines.order });
}

// ---------- the counter ----------

export function pickIngredient(game, ingId) {
  const s = game.shift;
  if (!s || s.closed) return { ok: false };
  const ing = INGREDIENTS[ingId];
  if (!ing || !game.unlocked.includes(ingId)) return { ok: false };
  s.bowl[ing.step] = s.bowl[ing.step] === ingId ? null : ingId; // click again to take it out
  return { ok: true };
}

export function clearBowl(game) {
  const s = game.shift;
  s.bowl = { base: null, sauce: null, topping: null };
}

export function dishForBuild(build) {
  return Object.keys(DISHES).find((id) => DISHES[id].build.every((ing, i) => build[i] === ing)) ?? null;
}

export function bowlDish(game) {
  const b = game.shift.bowl;
  if (!b.base || !b.sauce || !b.topping) return null;
  return dishForBuild([b.base, b.sauce, b.topping]);
}

export function cookBowl(game) {
  const s = game.shift;
  if (!s || s.closed || s.paused) return { ok: false, reason: '' };
  const b = s.bowl;
  if (!b.base || !b.sauce || !b.topping) return { ok: false, reason: '베이스, 국물·양념, 토핑을 하나씩 골라요' };
  const dish = bowlDish(game);
  if (!dish || !game.menu.includes(dish)) return { ok: false, reason: '오늘 메뉴에 없는 조합이에요' };
  const slot = s.burners.findIndex((x) => x === null);
  if (slot < 0) return { ok: false, reason: '화구가 꽉 찼어요' };
  const build = [b.base, b.sauce, b.topping];
  const short = build.find((ing) => game.stock[ing] < 1);
  if (short) return { ok: false, reason: `${INGREDIENTS[short].name}이(가) 떨어졌어요` };
  const broth = INGREDIENTS[b.sauce].broth;
  if (broth) {
    if (s.pot.refillLeft > 0) return { ok: false, reason: '육수가 아직 끓고 있어요' };
    if (s.pot.ladles < 1) return { ok: false, reason: '육수 냄비가 비었어요' };
    s.pot.ladles -= 1;
  }
  for (const ing of build) game.stock[ing] -= 1;
  s.burners[slot] = { dish, left: COOK_MINUTES };
  clearBowl(game);
  return { ok: true, dish, slot };
}

export function refillPot(game) {
  const s = game.shift;
  if (!s || s.closed) return false;
  if (s.pot.refillLeft > 0 || s.pot.ladles === s.pot.cap) return false;
  s.pot.ladles = 0;
  s.pot.refillLeft = POT_REFILL_MINUTES;
  return true;
}

// Hand a finished bowl to the first person in line who ordered it.
export function serveBurner(game, slot) {
  const s = game.shift;
  const b = s?.burners[slot];
  if (!b || b.left > 0 || memoryActive(game)) return { ok: false };
  s.burners[slot] = null;
  const idx = s.line.findIndex((c) => c.order === b.dish);
  if (idx < 0) {
    s.snacks += 1;
    emit(s, { type: 'snack', dish: b.dish });
    return { ok: true, snack: true };
  }
  const [c] = s.line.splice(idx, 1);
  const price = DISHES[b.dish].price;
  const tip = c.fits ? TIP_FIT : TIP_OTHER;
  s.sales += price;
  s.tips += tip;
  s.served += 1;
  if (c.fits) s.fitCount += 1;
  game.money += price + tip;
  emit(s, { type: 'served', id: c.id, crowd: c.crowd, variant: c.variant, dish: b.dish, price, tip, fits: c.fits, nurse: !!c.nurse });
  if (c.nurse) nurseServed(game);
  return { ok: true, customer: c, price, tip };
}

function nurseServed(game) {
  const s = game.shift;
  const lines = NURSE.lines[game.night];
  if (lines?.served) emit(s, { type: 'say', who: 'nurse', text: lines.served });
  if (game.night === 2) {
    game.nurseKnown = true;
    s.nurse.state = 'seated';
    s.nurse.lingerStart = s.clock;
  } else {
    s.nurse.state = 'gone';
  }
}

// Out of something mid-shift: run to the corner shop for one serving at double price.
export function rushBuy(game, ingId) {
  const s = game.shift;
  if (!s || s.closed) return false;
  const price = INGREDIENTS[ingId].cost * RUSH_PRICE_MULT;
  if (game.money < price) return false;
  game.money -= price;
  s.rushCost += price;
  game.stock[ingId] += 1;
  return true;
}

export function shiftIngredientsShown(game) {
  // every unlocked ingredient, grouped by step, in data order.
  // 반죽 only shows during the memory order, once she has taught it to you.
  const inMemory = memoryActive(game);
  const out = {};
  for (const step of STEPS) {
    out[step] = Object.keys(INGREDIENTS).filter((id) => {
      if (INGREDIENTS[id].step !== step) return false;
      if (INGREDIENTS[id].secret) return inMemory && id === 'banjuk' && game.knowsBanjuk;
      return game.unlocked.includes(id);
    });
  }
  return out;
}
