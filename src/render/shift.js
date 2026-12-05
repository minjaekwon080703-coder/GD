// The shift: the street and the line on top, your counter below.
import {
  tickShift, drainEvents, pickIngredient, clearBowl, cookBowl, serveBurner, refillPot, rushBuy,
  bowlDish, shiftIngredientsShown,
} from '../core/shift.js';
import {
  memoryActive, memoryAdvance, memoryPick, memoryRestart, memoryServe, memoryLines, memoryClues, memoryStep,
} from '../core/memory.js';
import { finishShift, won } from '../core/game.js';
import { crowdAt, clockLabel } from '../core/time.js';
import {
  DISHES, INGREDIENTS, STEPS, NURSE, SHIFT_MINUTES, RUSH_PRICE_MULT, REAL_SECONDS_PER_GAME_MINUTE,
  COOK_MINUTES, POT_REFILL_MINUTES,
} from '../core/data.js';
import { drawStreet, drawCart, CART_X } from './street.js';
import { PAL } from './ui.js';
import { TAG_SHORT, buildLabel, tagChip } from './prep.js';

const LINE_X0 = 204;
const LINE_DX = 46;
const FEET_Y = 150;
const SEAT_X = CART_X + 168;
const ROW_Y = [154, 188, 222];
const ROW_LABEL = { base: ['베이스'], sauce: ['국물', '양념'], topping: ['토핑'] };
const TILE_X0 = 44, TILE_W = 42, TILE_DX = 44;
const BOWL_X = 268, BOWL_W = 92;
const BURN_X = 364, BURN_W = 110;

// colours used to fill the bowl preview
const FOOD = {
  tteok: '#f3ead7', eomuk: '#d9a55c', myeon: '#f0d27a', banjuk: '#efe3c8',
  gochujang: '#c8322a', myeolchi: '#e8c890', ramyeon: '#e2582e', ganjang: '#5a3a28',
  egg: '#f4b42a', pa: '#5aa14a', hobak: '#9ad07a', oi: '#3b7334', kkae: '#f3e2b8',
};

export function enterShift(app) {
  app.view = {
    pos: new Map(),
    leaving: [],
    floats: [],
    say: null,
    showRecipes: app.game.night === 1,
    status: null,
  };
}

function custSprite(c) {
  return c.nurse ? 'nurse' : `cust_${c.crowd}_${c.variant}`;
}

function status(app, text, secs = 3) {
  app.view.status = { text, until: app.t + secs };
}

export function updateShift(app, dt) {
  const { game, view } = app;
  const s = game.shift;
  tickShift(game, (dt * app.speed) / REAL_SECONDS_PER_GAME_MINUTE);
  for (const ev of drainEvents(game)) onEvent(app, ev);

  s.line.forEach((c, i) => {
    const target = LINE_X0 + i * LINE_DX;
    const cur = view.pos.get(c.id) ?? 500;
    const step = 70 * dt;
    view.pos.set(c.id, Math.abs(target - cur) <= step ? target : cur + Math.sign(target - cur) * step);
  });
  for (const l of view.leaving) l.x += l.vx * dt;
  view.leaving = view.leaving.filter((l) => l.x > -20 && l.x < 500);
  view.floats = view.floats.filter((f) => f.until > app.t);
}

function onEvent(app, ev) {
  const { view, game } = app;
  const s = game.shift;
  if (ev.type === 'served') {
    const x = view.pos.get(ev.id) ?? LINE_X0;
    view.pos.delete(ev.id);
    const sprite = ev.nurse ? 'nurse' : `cust_${ev.crowd}_${ev.variant}`;
    if (!(ev.nurse && s.nurse.state === 'seated')) view.leaving.push({ sprite, x, vx: 40 });
    view.floats.push({ text: `+${won(ev.price + ev.tip)}`, x: x + 8, y: 96, until: app.t + 1.6, born: app.t, color: ev.fits ? PAL.warm : PAL.text });
    if (ev.fits) view.floats.push({ text: '팁!', x: x + 8, y: 84, until: app.t + 1.6, born: app.t, color: PAL.green });
  } else if (ev.type === 'snack') {
    status(app, `${DISHES[ev.dish].name}을(를) 주문한 손님이 없어서 직원 간식이 됐어요`);
  } else if (ev.type === 'say') {
    view.say = { text: ev.text, until: app.t + 5 };
  } else if (ev.type === 'nurseLeaves') {
    view.leaving.push({ sprite: 'nurse', x: s.memory ? LINE_X0 : SEAT_X, vx: 36 });
  } else if (ev.type === 'learn') {
    status(app, NURSE.lines[3].learnBanjuk, 5);
  } else if (ev.type === 'potReady') {
    status(app, '육수가 다 끓었어요');
  } else if (ev.type === 'memoryServed') {
    const x = LINE_X0 + 8;
    view.floats.push({ text: `+${won(ev.price + ev.tip)}`, x, y: 96, until: app.t + 2, born: app.t, color: PAL.warm });
  }
}

// ------------------------------------------------------------------ drawing

export function drawShift(app) {
  const { g, game, S, t, view } = app;
  const s = game.shift;
  drawStreet(g, S);
  drawCart(g, S, t, { bright: game.upgrades.lantern });

  // the nurse on her stool (night 2)
  if (s.nurse.state === 'seated') {
    g.sprite(S.stool, SEAT_X + 1, FEET_Y - 12);
    g.sprite(S.nurse, SEAT_X, FEET_Y - 40);
    const L = NURSE.lines[2].linger;
    const k = Math.min(L.length - 1, Math.floor(((s.clock - s.nurse.lingerStart) / NURSE.lingerMinutes) * (L.length + 1)) - 1);
    if (k >= 0 && !(view.say && view.say.until > t)) speech(g, L[k], SEAT_X + 8, FEET_Y - 44, 150);
  }

  // the line
  s.line.forEach((c) => {
    const x = view.pos.get(c.id) ?? 500;
    const walking = Math.abs(x - (LINE_X0 + s.line.indexOf(c) * LINE_DX)) > 0.5;
    const bob = walking ? Math.floor(t * 8) % 2 : 0;
    g.sprite(S[custSprite(c)], x, FEET_Y - 32 - bob);
    if (!walking) orderBubble(app, c, x + 8, FEET_Y - 46);
  });
  for (const l of view.leaving) g.sprite(S[l.sprite], l.x, FEET_Y - 32 - (Math.floor(t * 8) % 2));

  // the nurse's words
  if (view.say && view.say.until > t) {
    const nurse = s.line.find((c) => c.nurse);
    const x = nurse ? (view.pos.get(nurse.id) ?? LINE_X0) + 8 : SEAT_X + 8;
    speech(g, view.say.text, x, FEET_Y - 60, 150);
  }

  for (const f of view.floats) {
    const rise = (t - f.born) * 14;
    g.text(f.text, f.x, f.y - rise, { font: 'bold', color: f.color, align: 'center', shadow: PAL.ink });
  }

  if (view.showRecipes) drawRecipes(app);
  drawTopBar(app);
  drawCounter(app);
  if (memoryActive(game)) drawMemory(app);
  else if (s.closed) drawClosed(app);
  else if (s.paused) drawPaused(app);
  drawStatus(app);
}

function speech(g, text, cx, bottomY, maxW) {
  const lines = g.wrap(text, maxW - 10, 'small');
  const w = Math.min(maxW, Math.max(...lines.map((l) => g.measure(l, 'small'))) + 10);
  const h = lines.length * 11 + 6;
  const x = Math.max(4, Math.min(476 - w, cx - w / 2));
  const y = bottomY - h;
  g.panel(x, y, w, h, PAL.paper, PAL.paperEdge);
  g.rect(Math.round(cx) - 2, y + h - 1, 4, 3, PAL.paper);
  lines.forEach((l, i) => g.text(l, x + 5, y + 2 + i * 11, { font: 'small', color: PAL.ink }));
}

function orderBubble(app, c, cx, bottomY) {
  const { g, ui } = app;
  const label = c.order === 'memory' ? '…' : DISHES[c.order].name;
  const w = g.measure(label, 'small') + (c.fits ? 14 : 8);
  const x = Math.round(cx - w / 2), y = bottomY - 13;
  g.panel(x, y, w, 13, PAL.paper, c.nurse ? PAL.mint : PAL.paperEdge);
  g.rect(Math.round(cx) - 1, y + 12, 3, 2, PAL.paper);
  g.text(label, x + 4, y + 1, { font: 'small', color: PAL.ink });
  if (c.fits) star(g, x + w - 8, y + 4, PAL.orange);
  if (c.order !== 'memory') {
    ui.region(x, y, w, 14, () => {
      const d = DISHES[c.order];
      status(app, `${d.name} = ${d.build.map((i) => INGREDIENTS[i].name).join(' + ')}${c.fits ? ' · 지금 손님이 원하는 메뉴 ★' : ''}`, 4);
    });
  }
}

function star(g, x, y, color) {
  g.rect(x + 2, y, 1, 5, color);
  g.rect(x, y + 2, 5, 1, color);
  g.rect(x + 1, y + 1, 3, 3, color);
}

function drawTopBar(app) {
  const { g, ui, game } = app;
  const s = game.shift;
  g.rect(0, 0, g.W, 14, '#0d1129');
  g.text(`${game.night}번째 밤`, 4, 1, { font: 'small', color: PAL.dim });
  g.text(clockLabel(s.clock), 56, 0, { font: 'bold', color: PAL.warm });
  if (s.clock >= SHIFT_MINUTES) {
    g.text('마지막 손님까지!', 122, 1, { font: 'small', color: PAL.mint });
  } else {
    const c = crowdAt(s.clock);
    const w = g.text(c.name, 122, 1, { font: 'small' });
    tagChip(g, c.wants, 126 + w, 1);
    g.text('메뉴를 찾아요', 132 + w + g.measure(TAG_SHORT[c.wants], 'small') + 4, 1, { font: 'small', color: PAL.dim });
  }
  g.text(won(game.money), 380, 0, { font: 'bold', align: 'right' });
  ui.button(g, { x: 386, y: 1, w: 40, h: 12, label: '레시피', font: 'small', selected: app.view.showRecipes,
    onClick: () => { app.view.showRecipes = !app.view.showRecipes; } });
  ui.button(g, { x: 430, y: 1, w: 46, h: 12, label: s.paused ? '계속' : '멈춤', font: 'small',
    disabled: memoryActive(game) || s.closed, onClick: () => { s.paused = !s.paused; } });
}

function drawRecipes(app) {
  const { g, game } = app;
  const h = 15 + game.menu.length * 12;
  g.ctx.globalAlpha = 0.92;
  g.panel(4, 17, 174, h, '#1d1830', PAL.edge);
  g.ctx.globalAlpha = 1;
  g.text('오늘의 메뉴', 9, 18, { font: 'small', color: PAL.warm });
  game.menu.forEach((id, i) => {
    g.text(DISHES[id].name, 9, 30 + i * 12, { font: 'small' });
    g.text(buildLabel(id), 172, 30 + i * 12, { font: 'small', color: PAL.dim, align: 'right' });
  });
}

// ------------------------------------------------------------------ counter

function drawCounter(app) {
  const { g, ui, game, S } = app;
  const s = game.shift;
  const inMemory = memoryActive(game);
  const m = s.memory;
  g.rect(0, 150, g.W, 120, PAL.wood);
  g.rect(0, 150, g.W, 2, PAL.woodEdge);

  const shown = shiftIngredientsShown(game);
  const step = memoryStep(game);
  STEPS.forEach((st, r) => {
    const y = ROW_Y[r];
    const active = !inMemory || st === step;
    ROW_LABEL[st].forEach((l, i) => g.text(l, 6, y + 4 + i * 12 + (ROW_LABEL[st].length === 1 ? 6 : 0), {
      font: 'small', color: active ? PAL.text : PAL.faint,
    }));
    shown[st].forEach((id, i) => {
      const x = TILE_X0 + i * TILE_DX;
      const ing = INGREDIENTS[id];
      const picked = inMemory ? m.picks[r] === id : s.bowl[st] === id;
      const stock = game.stock[id];
      const empty = !inMemory && stock < 1;
      const hot = active && ui.hover(x, y, TILE_W, 32);
      const isNew = inMemory && id === 'banjuk';
      g.panel(x, y, TILE_W, 32, picked ? '#6a3a2a' : hot ? PAL.wood2 : '#2e221c', picked ? PAL.warm : isNew ? PAL.mint : PAL.woodEdge);
      if (!active) g.ctx.globalAlpha = 0.35;
      else if (empty) g.ctx.globalAlpha = 0.5;
      g.sprite(S[`ing_${id}`], x + 13, y + 2);
      g.text(ing.short ?? ing.name, x + TILE_W / 2, y + 19, { font: 'small', color: PAL.text, align: 'center' });
      g.ctx.globalAlpha = 1;
      if (!inMemory) g.text(String(stock), x + TILE_W - 3, y + 1, { font: 'small', color: stock ? PAL.dim : PAL.red, align: 'right' });
      if (hot) {
        const price = ing.cost * RUSH_PRICE_MULT;
        app.view.hoverText = inMemory ? ing.name
          : empty ? `${ing.name} 다 떨어졌어요 · 누르면 편의점에서 1인분 ${won(price)}` : `${ing.name} · ${stock}인분 남음`;
      }
      if (!active) return;
      ui.region(x, y, TILE_W, 32, () => {
        if (inMemory) { memoryPick(game, id); return; }
        if (empty && s.bowl[st] !== id) {
          if (!rushBuy(game, id)) { status(app, '돈이 모자라요'); return; }
          status(app, `편의점에서 ${ing.name} 1인분을 사 왔어요`);
        }
        pickIngredient(game, id);
      });
    });
  });

  drawBowl(app);
  drawBurners(app);
}

function bowlContents(g, S, x, y, base, sauce, topping) {
  g.sprite(S.bowl, x, y, 2);
  if (sauce) g.rect(x + 6, y + 4, 30, 4, FOOD[sauce]);
  if (base) for (const [dx, dy] of [[8, 3], [16, 5], [24, 3], [30, 5]]) g.rect(x + dx, y + dy, 5, 2, FOOD[base]);
  if (topping) for (const [dx, dy] of [[12, 2], [21, 3], [27, 2]]) g.rect(x + dx, y + dy, 3, 2, FOOD[topping]);
}

function drawBowl(app) {
  const { g, ui, game, S } = app;
  const s = game.shift;
  const inMemory = memoryActive(game);
  const x = BOWL_X, w = BOWL_W;
  g.panel(x, 154, w, 100, '#2e221c', PAL.woodEdge);
  if (inMemory) {
    const m = s.memory;
    const [b, so, tp] = m.picks;
    g.text(`${NURSE.name}의 주문`, x + w / 2, 156, { font: 'small', color: PAL.mint, align: 'center' });
    bowlContents(g, S, x + 24, 172, b, so, tp);
    g.textBlock(m.picks.length ? m.picks.map((i) => INGREDIENTS[i].short ?? INGREDIENTS[i].name).join(' + ') : '…', x + 4, 198, w - 8, { font: 'small', color: PAL.dim, align: 'center', lineH: 11 });
    ui.button(g, { x: x + 4, y: 232, w: 40, h: 18, label: '처음부터', font: 'small', disabled: m.stage !== 'cook' && m.stage !== 'ready', onClick: () => memoryRestart(game) });
    ui.button(g, { x: x + 48, y: 232, w: 40, h: 18, label: '드리기', font: 'small', primary: m.stage === 'ready', disabled: m.stage !== 'ready', onClick: () => memoryServe(game) });
    return;
  }
  const { base, sauce, topping } = s.bowl;
  g.text('그릇', x + w / 2, 156, { font: 'small', color: PAL.dim, align: 'center' });
  bowlContents(g, S, x + 24, 172, base, sauce, topping);
  const done = base && sauce && topping;
  const dish = bowlDish(game);
  let label = '재료를 골라요';
  let color = PAL.faint;
  if (done) {
    if (dish && game.menu.includes(dish)) { label = DISHES[dish].name; color = PAL.warm; }
    else { label = '없는 메뉴'; color = PAL.red; }
  } else if (base || sauce || topping) {
    label = [base, sauce, topping].map((i) => (i ? (INGREDIENTS[i].short ?? INGREDIENTS[i].name) : '?')).join(' + ');
    color = PAL.dim;
  }
  if (done) g.text(label, x + w / 2, 200, { font: 'bold', color, align: 'center' });
  else g.textBlock(label, x + 4, 198, w - 8, { font: 'small', color, align: 'center', lineH: 11 });
  const free = s.burners.includes(null);
  ui.button(g, { x: x + 4, y: 232, w: 40, h: 18, label: '비우기', font: 'small', disabled: !(base || sauce || topping), onClick: () => clearBowl(game) });
  ui.button(g, { x: x + 48, y: 232, w: 40, h: 18, label: '불에 ▶', font: 'small', primary: done && free, disabled: !done || s.closed,
    onClick: () => {
      const r = cookBowl(game);
      if (!r.ok && r.reason) status(app, r.reason);
    } });
}

function drawBurners(app) {
  const { g, ui, game, S, t } = app;
  const s = game.shift;
  const inMemory = memoryActive(game);
  for (let i = 0; i < 2; i++) {
    const y = 154 + i * 34, x = BURN_X;
    if (i >= s.burners.length) {
      g.panel(x, y, BURN_W, 30, '#241a16', '#3a2a22');
      g.text('화구 하나 더 (새벽 장터)', x + BURN_W / 2, y + 10, { font: 'small', color: PAL.faint, align: 'center' });
      continue;
    }
    const b = s.burners[i];
    const ready = b && b.left === 0;
    const hot = ready && !inMemory && ui.hover(x, y, BURN_W, 30);
    g.panel(x, y, BURN_W, 30, hot ? '#5a3a2a' : '#2e221c', ready ? PAL.warm : PAL.woodEdge);
    g.sprite(S.burner, x + 3, y + 17);
    if (b) {
      g.sprite(S.bowl, x + 7, y + 6);
      g.rect(x + 9, y + 8, 14, 2, FOOD[DISHES[b.dish].build[1]]);
      g.text(DISHES[b.dish].name, x + 38, y + 2, { font: 'small' });
      if (ready) {
        g.text(Math.floor(t * 2) % 2 ? '완성! 눌러서 내기' : '완성!', x + 38, y + 15, { font: 'small', color: PAL.warm });
        if (!inMemory) ui.region(x, y, BURN_W, 30, () => serveBurner(game, i));
      } else {
        const frac = 1 - b.left / COOK_MINUTES;
        g.rect(x + 38, y + 18, 66, 4, '#1a1423');
        g.rect(x + 38, y + 18, Math.round(66 * frac), 4, PAL.orange);
        // steam
        for (let k = 0; k < 3; k++) {
          const sy = y + 4 - ((t * 10 + k * 5) % 10);
          g.rect(x + 10 + k * 5, sy, 1, 2, '#ffffff60');
        }
      }
    } else {
      g.text('비어 있어요', x + 38, y + 9, { font: 'small', color: PAL.faint });
    }
  }
  // broth pot
  const p = s.pot;
  const x = BURN_X, y = 222;
  g.panel(x, y, BURN_W, 32, '#2e221c', PAL.woodEdge);
  g.sprite(S.pot, x + 4, y + 6);
  if (p.refillLeft > 0) {
    g.text('육수 끓는 중…', x + 32, y + 2, { font: 'small', color: PAL.warm });
    g.rect(x + 32, y + 14, 72, 4, '#1a1423');
    g.rect(x + 32, y + 14, Math.round(72 * (1 - p.refillLeft / POT_REFILL_MINUTES)), 4, PAL.warm);
    for (let k = 0; k < 3; k++) g.rect(x + 9 + k * 5, y + 4 - ((t * 10 + k * 4) % 8), 1, 2, '#ffffff70');
  } else {
    g.text(`육수 ${p.ladles}/${p.cap}국자`, x + 32, y + 2, { font: 'small', color: p.ladles ? PAL.text : PAL.red });
    g.rect(x + 32, y + 14, 72, 4, '#1a1423');
    g.rect(x + 32, y + 14, Math.round((72 * p.ladles) / p.cap), 4, '#e8c890');
  }
  ui.button(g, { x: x + 32, y: y + 19, w: 72, h: 12, label: '다시 끓이기', font: 'small',
    disabled: p.refillLeft > 0 || p.ladles === p.cap || inMemory, onClick: () => refillPot(game) });
}

// ------------------------------------------------------------------ overlays

function drawMemory(app) {
  const { g, ui, game, S, t } = app;
  const m = game.shift.memory;
  g.ctx.globalAlpha = 0.6; g.rect(0, 14, g.W, 136, '#0d1129'); g.ctx.globalAlpha = 1;
  const x = 8, y = 18, w = 464, h = 128;
  g.panel(x, y, w, h, '#1d1830', PAL.mint);
  g.sprite(S.nurse, x + 10, y + 22, 2);
  const name = game.nurseKnown ? NURSE.name : '간호사';
  g.text(name, x + 26, y + 92, { font: 'bold', color: PAL.mint, align: 'center' });
  const tx = x + 52, tw = w - 62;
  if (m.stage === 'intro' || m.stage === 'result') {
    const lines = memoryLines(game);
    g.textBlock(lines[Math.min(m.lineIdx, lines.length - 1)], tx, y + 10, tw, { lineH: 16 });
    if (Math.floor(t * 2) % 2) g.text('▶ 눌러서 계속', x + w - 8, y + h - 14, { font: 'small', color: PAL.dim, align: 'right' });
    ui.region(x, y, w, h, () => memoryAdvance(game));
    return;
  }
  let ty = y + 6;
  memoryClues(game).forEach((clue, i, all) => {
    const latest = i === all.length - 1;
    ty += g.textBlock(`“${clue}”`, tx, ty, tw, { font: latest ? 'body' : 'small', color: latest ? PAL.text : PAL.dim, lineH: latest ? 15 : 12 }) + 3;
  });
  const prompt = m.stage === 'ready'
    ? '이걸로 될까요? 아래에서 [드리기]를 눌러요. 한 번뿐이에요.'
    : `아래에서 ${['베이스를', '국물이나 양념을', '토핑을'][m.picks.length]} 골라요.`;
  g.text(prompt, tx, y + h - 15, { font: 'small', color: PAL.warm });
}

function drawClosed(app) {
  const { g, ui, game } = app;
  g.ctx.globalAlpha = 0.5; g.rect(0, 14, g.W, 136, '#0d1129'); g.ctx.globalAlpha = 1;
  g.panel(120, 50, 240, 64, '#1d1830', PAL.warm);
  g.text('새벽 4시.', 240, 58, { font: 'bold', color: PAL.warm, align: 'center' });
  g.text('마지막 손님까지 다 드시고 갔어요.', 240, 74, { align: 'center' });
  ui.button(g, { x: 180, y: 92, w: 120, h: 16, label: '가게 정리하기 ▶', primary: true, onClick: () => {
    finishShift(game);
    app.go('dawn');
  } });
}

function drawPaused(app) {
  const { g, ui, game } = app;
  g.ctx.globalAlpha = 0.5; g.rect(0, 14, g.W, 136, '#0d1129'); g.ctx.globalAlpha = 1;
  g.text('잠시 멈춤', 240, 70, { font: 'big', color: PAL.warm, align: 'center', shadow: PAL.ink });
  g.text('스페이스나 [계속]을 눌러요', 240, 100, { font: 'small', color: PAL.dim, align: 'center' });
  ui.region(0, 14, g.W, 136, () => { game.shift.paused = false; });
}

function drawStatus(app) {
  const { g, view, t } = app;
  const text = view.hoverText ?? (view.status && view.status.until > t ? view.status.text : null);
  view.hoverText = null;
  g.rect(0, 257, g.W, 13, '#1f1612');
  if (text) g.text(text, 6, 258, { font: 'small', color: PAL.paper });
  else g.text('손님 말풍선을 누르면 레시피가 보여요 · ★ = 지금 손님이 원하는 메뉴(팁이 커요)', 6, 258, { font: 'small', color: PAL.faint });
}

