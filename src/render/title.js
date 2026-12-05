import { drawStreet, drawCart } from './street.js';
import { PAL } from './ui.js';

export function drawTitle(app) {
  const { g, ui, S, t } = app;
  drawStreet(g, S);
  drawCart(g, S, t, { owner: false });
  g.ctx.globalAlpha = 0.55;
  g.rect(0, 0, g.W, g.H, '#0d1129');
  g.ctx.globalAlpha = 1;
  g.text('밤포차', 240, 52, { font: 'title', color: PAL.warm, align: 'center', shadow: '#7e2c16' });
  g.text('골목 끝 포장마차, 밤 10시부터 새벽 4시까지', 240, 100, { color: PAL.text, align: 'center' });
  g.text('세 밤 데모', 240, 118, { font: 'small', color: PAL.dim, align: 'center' });
  ui.button(g, { x: 190, y: 160, w: 100, h: 22, label: '시작하기', primary: true, onClick: () => app.start() });
  g.text('마우스로 플레이해요 · 스페이스: 잠시 멈춤', 240, 236, { font: 'small', color: PAL.dim, align: 'center' });
  g.text('글꼴: 갈무리 (SIL OFL) · 그림은 임시 초안', 240, 252, { font: 'small', color: PAL.faint, align: 'center' });
}
