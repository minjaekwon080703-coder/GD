// The end of the three-night demo.
import { won } from '../core/game.js';
import { PAL } from './ui.js';

export function drawEnding(app) {
  const { g, ui, game, S, t } = app;
  // dawn sky in bands
  const bands = ['#2a1d38', '#4a2d4a', '#7a3f50', '#c06850', '#f0a070'];
  bands.forEach((c, i) => g.rect(0, i * 22, g.W, 22, c));
  g.sprite(S.bg_street, 0, 110 - 104, 1);
  g.ctx.globalAlpha = 0.45; g.rect(0, 0, g.W, g.H, '#1d1830'); g.ctx.globalAlpha = 1;
  g.rect(0, 150, g.W, 120, '#1d1830');

  const correct = game.memoryResult === 'correct';
  g.text(correct ? '수제비' : '비 오는 날의 맛', 240, 18, { font: 'big', color: PAL.warm, align: 'center', shadow: '#7e2c16' });
  const lines = correct
    ? ['그 뒤로 비가 오는 밤이면, 그녀는 꼭 들렀다.', '메뉴판 맨 아래에는 작은 글씨로 한 줄이 생겼다.', '"수제비 — 비 오는 날만"']
    : ['그 뒤로도 그녀는 비 오는 밤마다 들렀다.', '언젠가 그 맛을 찾을 수 있을 것이다.'];
  lines.forEach((l, i) => g.text(l, 240, 160 + i * 16, { align: 'center', color: PAL.text }));
  g.sprite(S.nurse, 232, 112 + (Math.floor(t * 2) % 2));

  const total = game.history.reduce((s, n) => s + n.profit, 0);
  const served = game.history.reduce((s, n) => s + n.served, 0);
  g.text(`세 밤 동안 손님 ${served}명 · 번 돈 ${won(total)}`, 240, 220, { font: 'small', color: PAL.dim, align: 'center' });
  g.text('데모를 플레이해 줘서 고마워요.', 240, 234, { font: 'small', color: PAL.dim, align: 'center' });
  ui.button(g, { x: 190, y: 248, w: 100, h: 18, label: '처음부터', onClick: () => app.go('title') });
}
