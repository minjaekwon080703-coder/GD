// Dawn: how the night went, and one thing to spend it on.
import { shopItems, buyShopItem, nextNight, won } from '../core/game.js';
import { NURSE } from '../core/data.js';
import { drawStreet, drawCart } from './street.js';
import { PAL } from './ui.js';

export function drawDawn(app) {
  const { g, ui, game, S, t } = app;
  const sum = game.lastSummary;
  drawStreet(g, S);
  drawCart(g, S, t, { owner: false, bright: game.upgrades.lantern });
  // dawn tint
  g.ctx.globalAlpha = 0.35; g.rect(0, 0, g.W, 90, '#ff9e6a');
  g.ctx.globalAlpha = 0.55; g.rect(0, 0, g.W, g.H, '#2a1d38');
  g.ctx.globalAlpha = 1;
  g.text(`${game.night}번째 밤이 끝났어요 · 새벽`, 240, 4, { font: 'bold', color: PAL.warm, align: 'center' });

  // ---- summary
  g.panel(8, 20, 224, 222, PAL.panel, PAL.edge);
  let y = 26;
  const row = (label, value, color = PAL.text, font = 'body') => {
    g.text(label, 16, y, { font, color: PAL.dim });
    g.text(value, 224, y, { font, color, align: 'right' });
    y += 15;
  };
  row('손님', `${sum.served}명`);
  row('딱 맞는 메뉴', `${sum.fitCount}명`);
  row('매출', won(sum.sales));
  row('팁', won(sum.tips), PAL.green);
  row('재료비', `-${won(sum.stockCost)}`, PAL.red);
  if (sum.rushCost) row('편의점 급구매', `-${won(sum.rushCost)}`, PAL.red);
  g.rect(16, y, 208, 1, PAL.edge); y += 4;
  row('오늘 번 돈', won(sum.profit), sum.profit >= 0 ? PAL.warm : PAL.red, 'bold');
  row('가진 돈', won(game.money), PAL.warm, 'bold');
  y += 4;
  const notes = [];
  if (sum.missedLineFull) notes.push(`줄이 길어 그냥 지나간 사람 ${sum.missedLineFull}명`);
  if (sum.missedNoStock) notes.push(`재료가 없어 그냥 지나간 사람 ${sum.missedNoStock}명`);
  if (sum.snacks) notes.push(`직원 간식이 된 그릇 ${sum.snacks}개`);
  for (const n of notes) { g.text(n, 16, y, { font: 'small', color: PAL.dim }); y += 12; }

  // ---- the shop, or the last night's ending
  g.panel(240, 20, 232, 222, PAL.panel, PAL.edge);
  const items = shopItems(game);
  if (items.length) {
    g.text('새벽 장터', 248, 24, { font: 'bold' });
    g.text('재료 또는 수레, 하나만 골라요', 466, 26, { font: 'small', color: PAL.dim, align: 'right' });
    items.forEach((item, i) => {
      const iy = 42 + i * 32;
      g.panel(246, iy, 220, 30, item.owned ? '#2a3a30' : item.picked ? '#3a2a1e' : '#241d30',
        item.owned ? '#4a7a5a' : item.picked ? PAL.warm : PAL.edge);
      g.text(item.name, 252, iy + 2, { font: 'bold', color: item.owned ? PAL.green : item.picked ? PAL.warm : PAL.text });
      g.text(item.kind === 'ingredient' ? '재료' : '수레', 252 + g.measure(item.name, 'bold') + 6, iy + 4, { font: 'small', color: PAL.faint });
      g.text(item.note, 252, iy + 16, { font: 'small', color: PAL.dim });
      if (item.owned) {
        g.text('있음', 458, iy + 9, { font: 'small', color: PAL.green, align: 'right' });
      } else if (item.picked) {
        g.text(won(item.price), 412, iy + 4, { font: 'small', color: PAL.warm, align: 'right' });
        ui.button(g, { x: 418, y: iy + 7, w: 42, h: 16, label: '취소', font: 'small',
          onClick: () => { if (buyShopItem(game, item.id)) app.flash(`${item.name}을(를) 되돌렸어요`); } });
      } else {
        const swap = game.dawnPick !== null;
        g.text(won(item.price), 412, iy + 4, { font: 'small', color: item.affordable ? PAL.warm : PAL.faint, align: 'right' });
        ui.button(g, { x: 418, y: iy + 7, w: 42, h: 16, label: swap ? '바꾸기' : '고르기', font: 'small', disabled: !item.affordable,
          onClick: () => { if (buyShopItem(game, item.id)) app.flash(`${item.name}을(를) 골랐어요`); } });
      }
    });
    if (game.dawnPick) g.text('다음 밤으로 가기 전까지 바꿀 수 있어요', 248, 230, { font: 'small', color: PAL.dim });
    ui.button(g, { x: 366, y: 248, w: 106, h: 18, label: '다음 밤으로 ▶', primary: true, onClick: () => { nextNight(game); app.go('prep'); } });
  } else {
    g.text('윤희의 주문', 248, 24, { font: 'bold', color: PAL.mint });
    const text = game.memoryResult === 'correct'
      ? '반죽을 손으로 떼어 넣고, 멸치 육수에 애호박. 할머니의 수제비였어요.'
      : game.memoryResult === 'wrong'
        ? '오늘은 할머니의 맛을 찾지 못했어요. 그래도 그녀는 웃으며 다음에 또 오겠다고 했어요.'
        : `오늘 밤 ${NURSE.name}는 오지 못했어요.`;
    g.textBlock(text, 248, 44, 216, { color: PAL.text, lineH: 16 });
    ui.button(g, { x: 366, y: 248, w: 106, h: 18, label: '에필로그 ▶', primary: true, onClick: () => { nextNight(game); app.go('ending'); } });
  }
  app.drawFlash();
}
