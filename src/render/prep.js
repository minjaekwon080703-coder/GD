// Prep: put up to 4 dishes on the menu board and buy the night's ingredients.
import {
  availableDishes, toggleMenu, menuIngredients, adjustOrder, prepCost, suggestOrder, startShift, won, MENU_SLOTS,
} from '../core/game.js';
import { DISHES, INGREDIENTS, CROWDS, BUNDLE } from '../core/data.js';
import { clockLabel } from '../core/time.js';
import { PAL } from './ui.js';

export const TAG_SHORT = { filling: '든든', soup: '국물', fast: '빠름', light: '가벼움' };
export const TAG_COLOR = { filling: '#e0904a', soup: '#5aa0d0', fast: '#d0c050', light: '#80c080' };

export function buildLabel(dishId) {
  return DISHES[dishId].build.map((i) => INGREDIENTS[i].short ?? INGREDIENTS[i].name).join('+');
}

export function tagChip(g, tag, x, y) {
  const label = TAG_SHORT[tag];
  const w = g.measure(label, 'small') + 6;
  g.rect(x, y, w, 11, TAG_COLOR[tag]);
  g.text(label, x + 3, y, { font: 'small', color: PAL.ink });
  return w;
}

export function drawPrep(app) {
  const { g, ui, game } = app;
  g.clear('#1d1830');
  g.text(`${game.night}번째 밤 · 준비`, 8, 4, { font: 'bold', color: PAL.warm });
  g.text(`가진 돈 ${won(game.money)}`, 472, 4, { align: 'right' });

  // ---- menu board
  g.panel(6, 20, 230, 194, PAL.panel, PAL.edge);
  g.text(`메뉴판  ${game.menu.length}/${MENU_SLOTS}`, 12, 24, { font: 'bold' });
  g.text('눌러서 올리고 내려요', 230, 26, { font: 'small', color: PAL.dim, align: 'right' });
  availableDishes(game).forEach((id, i) => {
    const y = 42 + i * 27;
    const on = game.menu.includes(id);
    const hot = ui.hover(10, y, 222, 25);
    g.panel(10, y, 222, 25, on ? '#4a3240' : hot ? PAL.panel2 : '#241d30', on ? PAL.warm : PAL.edge);
    // checkbox: filled with a tick when the dish is on the board
    if (on) {
      g.rect(15, y + 8, 9, 9, PAL.warm);
      for (const [cx, cy] of [[17, 12], [18, 13], [19, 14], [20, 13], [21, 12], [22, 11]]) g.rect(cx, cy, 1, 1, PAL.ink);
    } else {
      g.frame(15, y + 8, 9, 9, PAL.edge);
    }
    g.text(DISHES[id].name, 30, y + 2, { font: 'bold', color: on ? PAL.text : PAL.dim });
    g.text(`${buildLabel(id)}`, 30, y + 14, { font: 'small', color: PAL.dim });
    let tx = 228;
    for (const tag of [...DISHES[id].tags].reverse()) {
      tx -= g.measure(TAG_SHORT[tag], 'small') + 6;
      tagChip(g, tag, tx, y + 3);
      tx -= 3;
    }
    g.text(won(DISHES[id].price), 228, y + 14, { font: 'small', color: PAL.warm, align: 'right' });
    ui.region(10, y, 222, 25, () => {
      if (!toggleMenu(game, id)) {
        app.flash(on ? '메뉴에 한 가지는 있어야 해요' : `메뉴판은 ${MENU_SLOTS}칸이에요. 하나를 먼저 내려요`);
      } else {
        suggestOrder(game);
      }
    });
  });
  if (availableDishes(game).length > MENU_SLOTS) {
    g.textBlock('메뉴가 네 가지를 넘었어요. 오늘 밤 손님에 맞춰 네 가지만 골라요.', 12, 196 - 12, 218, { font: 'small', color: PAL.mint });
  }

  // ---- shopping
  g.panel(242, 20, 232, 194, PAL.panel, PAL.edge);
  g.text('장보기', 248, 24, { font: 'bold' });
  g.text(`${BUNDLE}인분씩 · 남은 재료는 내일로`, 468, 26, { font: 'small', color: PAL.dim, align: 'right' });
  g.text('재료', 248, 40, { font: 'small', color: PAL.faint });
  g.text('있음', 334, 40, { font: 'small', color: PAL.faint, align: 'right' });
  g.text('살 양', 390, 40, { font: 'small', color: PAL.faint, align: 'center' });
  g.text('값', 468, 40, { font: 'small', color: PAL.faint, align: 'right' });
  menuIngredients(game).forEach((id, i) => {
    const y = 53 + i * 13;
    const n = game.prepOrder[id] || 0;
    g.text(INGREDIENTS[id].name, 248, y, { font: 'small' });
    g.text(String(game.stock[id]), 334, y, { font: 'small', color: game.stock[id] ? PAL.text : PAL.faint, align: 'right' });
    ui.button(g, { x: 352, y, w: 14, h: 12, label: '-', font: 'small', disabled: n === 0, onClick: () => adjustOrder(game, id, -1) });
    g.text(n ? `+${n}` : '0', 390, y, { font: 'small', color: n ? PAL.warm : PAL.faint, align: 'center' });
    ui.button(g, { x: 414, y, w: 14, h: 12, label: '+', font: 'small', onClick: () => {
      if (!adjustOrder(game, id, 1)) app.flash('돈이 모자라요');
    } });
    g.text(n ? won(n * INGREDIENTS[id].cost) : '-', 468, y, { font: 'small', color: n ? PAL.text : PAL.faint, align: 'right' });
  });
  const cost = prepCost(game);
  g.rect(248, 184, 220, 1, PAL.edge);
  g.text(`합계 ${won(cost)}`, 248, 190, { font: 'bold', color: cost > game.money ? PAL.red : PAL.warm });
  ui.button(g, { x: 382, y: 189, w: 86, h: 16, label: '추천대로 담기', font: 'small', onClick: () => suggestOrder(game) });

  // ---- who comes when
  const segW = 117;
  CROWDS.forEach((c, i) => {
    const x = 6 + i * segW;
    g.panel(x, 218, segW - 2, 26, '#241d30', PAL.edge);
    g.text(`${clockLabel(c.from)}~${clockLabel(c.to).split(' ')[1]}`, x + 4, 219, { font: 'small', color: PAL.dim });
    g.text(c.name, x + 4, 231, { font: 'small' });
    tagChip(g, c.wants, x + segW - 6 - (g.measure(TAG_SHORT[c.wants], 'small') + 6), 231);
  });

  // ---- go
  const note = game.night === 1
    ? '첫날이에요. 네 가지 메뉴로 시작해요. 손님이 원하는 걸 내면 팁이 커요.'
    : '맞는 메뉴를 낸 손님은 팁을 더 줘요.';
  g.textBlock(note, 8, 250, 350, { font: 'small', color: PAL.dim });
  ui.button(g, { x: 368, y: 248, w: 106, h: 18, label: '장사 시작 ▶', primary: true, onClick: () => {
    if (prepCost(game) > game.money) { app.flash('돈이 모자라요'); return; }
    startShift(game);
    app.go('shift');
  } });
  app.drawFlash();
}
