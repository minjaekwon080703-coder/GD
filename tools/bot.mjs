// A simple automated player, used by the tests and by `npm run sim` to check balance.
// `handSpeed` = game minutes (= real seconds) a person needs to build one bowl.
import { tickShift, pickIngredient, cookBowl, serveBurner, refillPot, rushBuy, clearBowl } from '../src/core/shift.js';
import { memoryActive, memoryAdvance, memoryPick, memoryServe } from '../src/core/memory.js';
import { startShift, finishShift, nextNight, shopItems, buyShopItem } from '../src/core/game.js';
import { DISHES, MEMORY_ANSWER, INGREDIENTS } from '../src/core/data.js';

// Plays until the shift closes (then returns the dawn summary), or until `until(game)` is true.
export function playShift(game, { handSpeed = 2.5, dt = 0.25, memoryPicks = MEMORY_ANSWER, maxMinutes = 2000, until = null } = {}) {
  const s = game.shift;
  let busy = 0;
  let t = 0;
  while (!s.closed && t < maxMinutes) {
    if (until?.(game)) return null;
    t += dt;
    if (memoryActive(game)) {
      const m = s.memory;
      if (m.stage === 'cook') memoryPick(game, memoryPicks[m.picks.length]);
      else if (m.stage === 'ready') memoryServe(game);
      else memoryAdvance(game);
      continue;
    }
    tickShift(game, dt);
    busy = Math.max(0, busy - dt);
    // hand over anything finished
    s.burners.forEach((b, i) => { if (b && b.left === 0) serveBurner(game, i); });
    if (s.pot.ladles === 0 && s.pot.refillLeft === 0) refillPot(game);
    if (busy > 0) continue;
    // cook for the first customer whose bowl isn't already on the fire
    const cooking = {};
    for (const b of s.burners) if (b) cooking[b.dish] = (cooking[b.dish] || 0) + 1;
    const target = s.line.find((c) => {
      if (!DISHES[c.order]) return false;
      if (cooking[c.order] > 0) { cooking[c.order] -= 1; return false; }
      return true;
    });
    if (!target || !s.burners.includes(null)) continue;
    clearBowl(game);
    for (const ing of DISHES[target.order].build) {
      if (game.stock[ing] < 1) rushBuy(game, ing);
      pickIngredient(game, ing);
    }
    const r = cookBowl(game);
    if (r.ok) busy = handSpeed;
    else if (INGREDIENTS[DISHES[target.order].build[1]].broth && s.pot.ladles === 0) refillPot(game);
  }
  return finishShift(game);
}

// Buys the first affordable thing on its wish list at each dawn.
export function playDemo(game, { wishList = ['oi', 'burner2', 'lantern', 'bigPot'], ...opts } = {}) {
  const nights = [];
  while (game.phase !== 'ending') {
    startShift(game);
    nights.push({ ...playShift(game, opts), moneyAfterShift: game.money });
    for (const id of wishList) {
      const item = shopItems(game).find((i) => i.id === id);
      if (item && !item.owned && item.affordable) { buyShopItem(game, id); nights.at(-1).bought = id; break; }
    }
    nextNight(game);
  }
  return nights;
}
