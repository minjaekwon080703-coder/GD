// The night loop outside the shift: prep (stock + menu), dawn (summary + shop), the demo's end.
// Pure rules: no DOM, no drawing.
import {
  INGREDIENTS, DISHES, STARTING_INGREDIENTS, STARTING_MONEY, BUNDLE, SHOP, DEMO_NIGHTS,
  CROWDS,
} from './data.js';
import { createShift } from './shift.js';

export { crowdAt, clockLabel } from './time.js';

export const MENU_SLOTS = 4;

export function newGame(seed = Date.now()) {
  const game = {
    seed,
    night: 1,
    phase: 'prep',             // prep → shift → dawn → (prep … ) → ending
    money: STARTING_MONEY,
    stock: Object.fromEntries(Object.keys(INGREDIENTS).map((id) => [id, 0])),
    unlocked: [...STARTING_INGREDIENTS],
    upgrades: { burner2: false, bigPot: false, lantern: false },
    menu: [],
    prepOrder: {},             // servings to buy this prep, charged when the shift starts
    knowsBanjuk: false,
    nurseKnown: false,         // she tells you her name on night 2
    memoryResult: null,        // null | 'correct' | 'wrong'
    dawnPick: null,            // the one shop item picked this dawn (an ingredient OR an upgrade)
    shift: null,
    lastSummary: null,
    history: [],
  };
  enterPrep(game);
  return game;
}

export function availableDishes(game) {
  return Object.keys(DISHES).filter((id) => {
    const d = DISHES[id];
    if (d.secret) return false;
    return d.build.every((ing) => game.unlocked.includes(ing));
  });
}

export function secretDishesKnown(game) {
  return game.memoryResult === 'correct' ? ['sujebi'] : [];
}

function enterPrep(game) {
  game.phase = 'prep';
  game.prepOrder = {};
  const avail = availableDishes(game);
  // keep last night's menu, dropping anything no longer available; night 1 fills all 4 slots
  game.menu = game.menu.filter((id) => avail.includes(id));
  if (game.menu.length === 0) game.menu = avail.slice(0, MENU_SLOTS);
  suggestOrder(game);
}

export function toggleMenu(game, dishId) {
  if (game.phase !== 'prep') return false;
  const i = game.menu.indexOf(dishId);
  if (i >= 0) {
    if (game.menu.length <= 1) return false; // keep at least one dish
    game.menu.splice(i, 1);
    return true;
  }
  if (game.menu.length >= MENU_SLOTS) return false;
  if (!availableDishes(game).includes(dishId)) return false;
  game.menu.push(dishId);
  return true;
}

export function menuIngredients(game) {
  const set = new Set();
  for (const id of game.menu) for (const ing of DISHES[id].build) set.add(ing);
  return Object.keys(INGREDIENTS).filter((id) => set.has(id));
}

export function prepCost(game) {
  let total = 0;
  for (const [id, n] of Object.entries(game.prepOrder)) total += n * INGREDIENTS[id].cost;
  return total;
}

export function adjustOrder(game, ingId, bundles) {
  if (game.phase !== 'prep') return false;
  const cur = game.prepOrder[ingId] || 0;
  const next = Math.max(0, cur + bundles * BUNDLE);
  const delta = (next - cur) * INGREDIENTS[ingId].cost;
  if (delta > 0 && prepCost(game) + delta > game.money) return false;
  game.prepOrder[ingId] = next;
  return true;
}

// Expected customers per night, used for the "suggested shopping" button.
export function expectedCustomers(game) {
  let total = 0;
  for (const c of CROWDS) total += (c.rate * (c.to - c.from)) / 60;
  if (game.upgrades.lantern) total *= 1.3;
  return Math.min(total * 0.95, 60); // the line cap turns a few passers-by away
}

export function suggestOrder(game) {
  game.prepOrder = {};
  const perDish = expectedCustomers(game) / game.menu.length;
  const need = {};
  for (const id of game.menu) for (const ing of DISHES[id].build) need[ing] = (need[ing] || 0) + perDish;
  for (const [ing, n] of Object.entries(need)) {
    const short = Math.max(0, Math.ceil(n) - game.stock[ing]);
    game.prepOrder[ing] = Math.ceil(short / BUNDLE) * BUNDLE;
  }
  // scale back if it costs more than we have
  while (prepCost(game) > game.money) {
    const biggest = Object.keys(game.prepOrder).sort((a, b) => game.prepOrder[b] - game.prepOrder[a])[0];
    if (!biggest || game.prepOrder[biggest] === 0) break;
    game.prepOrder[biggest] -= BUNDLE;
  }
}

export function startShift(game, seed) {
  if (game.phase !== 'prep') return false;
  const cost = prepCost(game);
  if (cost > game.money) return false;
  game.money -= cost;
  for (const [id, n] of Object.entries(game.prepOrder)) game.stock[id] += n;
  game.phase = 'shift';
  game.shift = createShift(game, seed ?? (game.seed + game.night * 7919));
  game.shift.stockCost = cost;
  return true;
}

export function finishShift(game) {
  const s = game.shift;
  if (!s || !s.closed) return false;
  const summary = {
    night: game.night,
    served: s.served,
    fitCount: s.fitCount,
    sales: s.sales,
    tips: s.tips,
    stockCost: s.stockCost,
    rushCost: s.rushCost,
    missedLineFull: s.missed.lineFull,
    missedNoStock: s.missed.noStock,
    snacks: s.snacks,
  };
  summary.profit = summary.sales + summary.tips - summary.stockCost - summary.rushCost;
  game.lastSummary = summary;
  game.history.push(summary);
  game.phase = 'dawn';
  game.dawnPick = null;
  return summary;
}

export function shopItems(game) {
  if (game.night >= DEMO_NIGHTS) return [];
  return SHOP.map((item) => {
    const picked = game.dawnPick === item.id;
    const owned = !picked && (item.kind === 'upgrade'
      ? game.upgrades[item.id]
      : item.gives.every((g) => game.unlocked.includes(g)));
    // Switching picks refunds the current one, so count it as spendable.
    const refund = game.dawnPick && !picked ? SHOP.find((i) => i.id === game.dawnPick).price : 0;
    return { ...item, owned, picked, affordable: game.money + refund >= item.price };
  });
}

function applyItem(game, item, on) {
  if (item.kind === 'upgrade') game.upgrades[item.id] = on;
  else if (on) game.unlocked.push(...item.gives);
  else game.unlocked = game.unlocked.filter((g) => !item.gives.includes(g));
}

// One pick per dawn: an ingredient OR a cart upgrade. Picking another item swaps (with a refund)
// until you move on to the next night; picking the same item again puts it back.
export function buyShopItem(game, itemId) {
  if (game.phase !== 'dawn') return false;
  const item = shopItems(game).find((i) => i.id === itemId);
  if (!item || item.owned) return false;
  if (item.picked) return returnShopItem(game);
  if (!item.affordable) return false;
  if (game.dawnPick) returnShopItem(game);
  game.money -= item.price;
  applyItem(game, item, true);
  game.dawnPick = item.id;
  return true;
}

export function returnShopItem(game) {
  if (game.phase !== 'dawn' || !game.dawnPick) return false;
  const item = SHOP.find((i) => i.id === game.dawnPick);
  game.money += item.price;
  applyItem(game, item, false);
  game.dawnPick = null;
  return true;
}

export function nextNight(game) {
  if (game.phase !== 'dawn') return false;
  game.shift = null;
  game.dawnPick = null;
  if (game.night >= DEMO_NIGHTS) {
    game.phase = 'ending';
    return true;
  }
  game.night += 1;
  enterPrep(game);
  return true;
}

export function won(n) {
  return `₩${Math.round(n).toLocaleString('en-US')}`;
}
