// Browser entry: loads the font and sprites, runs the loop, switches screens.
// All game rules live in src/core; this file and src/render only draw and pass clicks along.
import { createScreen, loadFonts, loadSprites, toLogical } from './render/screen.js';
import { createUI, PAL } from './render/ui.js';
import { newGame } from './core/game.js';
import { memoryActive, memoryAdvance } from './core/memory.js';
import { drawTitle } from './render/title.js';
import { drawPrep } from './render/prep.js';
import { enterShift, updateShift, drawShift } from './render/shift.js';
import { drawDawn } from './render/dawn.js';
import { drawEnding } from './render/ending.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);

async function boot() {
  const g = createScreen(canvas);
  g.clear('#0d1129');
  await loadFonts();
  const S = await loadSprites();
  const ui = createUI();

  const app = {
    g, ui, S,
    t: 0,
    scene: 'title',
    game: null,
    view: null,
    // ?speed=4 plays the shift four times faster (handy for testing)
    speed: Math.max(0.25, Math.min(20, Number(params.get('speed')) || 1)),
    flashMsg: null,
    start() {
      app.game = newGame(Number(params.get('seed')) || Date.now());
      app.go('prep');
    },
    go(scene) {
      app.scene = scene;
      app.flashMsg = null;
      if (scene === 'shift') enterShift(app);
    },
    flash(text) { app.flashMsg = { text, until: app.t + 2.5 }; },
    drawFlash() {
      if (!app.flashMsg || app.flashMsg.until < app.t) return;
      const w = g.measure(app.flashMsg.text, 'small') + 16;
      g.panel(240 - w / 2, 226 - 24, w, 16, '#1d1830', PAL.warm);
      g.text(app.flashMsg.text, 240, 226 - 22, { font: 'small', color: PAL.warm, align: 'center' });
    },
  };
  // for poking at the game from the browser console
  window.nightStall = app;

  canvas.addEventListener('pointermove', (e) => ui.onPointerMove(toLogical(canvas, e)));
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); ui.onPointerDown(toLogical(canvas, e)); });
  window.addEventListener('keydown', (e) => {
    if (app.scene !== 'shift' || !app.game?.shift) return;
    const s = app.game.shift;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (memoryActive(app.game)) memoryAdvance(app.game);
      else if (e.code === 'Space' && !s.closed) s.paused = !s.paused;
    }
  });
  // stop the clock when the tab is hidden: a calm game shouldn't run on without you
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && app.scene === 'shift' && app.game?.shift && !app.game.shift.closed) app.game.shift.paused = true;
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    app.t += dt;
    ui.begin();
    if (app.scene === 'shift') updateShift(app, dt);
    switch (app.scene) {
      case 'title': drawTitle(app); break;
      case 'prep': drawPrep(app); break;
      case 'shift': drawShift(app); break;
      case 'dawn': drawDawn(app); break;
      case 'ending': drawEnding(app); break;
      default: break;
    }
    ui.end();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot().catch((err) => {
  console.error(err);
  document.body.insertAdjacentHTML('beforeend', `<pre class="error">${String(err.stack || err)}</pre>`);
});
