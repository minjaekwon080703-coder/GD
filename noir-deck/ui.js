// ============================================================================
//  NOIR DECK — THE SCREEN
// ============================================================================
//  Draws the game and handles clicks. All the rules are in rules.js; this file
//  only asks the rules to do things (play a card, end the turn) and then
//  redraws everything.
//
//  Street fight  = side view: you on the left, the enemy on the right.
//  Interrogation = first person: the suspect across a table, your hands
//                  holding the cards.
// ============================================================================

(function () {
  'use strict';

  const R = window.NoirRules;
  const DATA = window.NOIR_DATA;
  const stage = document.getElementById('stage');

  const ui = {
    run: null,
    screen: 'title',   // 'title' until Start is pressed, then follows the run
    pileView: null,    // 'draw' | 'discard' | 'deck' | null
    busy: false,       // true while the enemy's turn is animating
    dev: (() => { try { return localStorage.getItem('noirDeckDev') === '1'; } catch { return false; } })(),
    lastLog: 0,
  };

  // ------------------------------------------------------------------ helpers
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const seedFromUrl = () => {
    const s = new URLSearchParams(location.search).get('seed');
    return s == null ? null : Number(s);
  };
  const enemyDef = () => DATA.enemies[ui.run.fight.enemyId];

  function fitStage() {
    const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `scale(${s}) translate(-50%, -50%)`;
    stage.style.transformOrigin = '0 0';
    // keep it centred after scaling
    stage.style.left = `${(window.innerWidth - 1280 * s) / 2 + 640 * s}px`;
    stage.style.top = `${(window.innerHeight - 720 * s) / 2 + 360 * s}px`;
  }

  function showError(err) {
    const box = document.createElement('div');
    box.className = 'error';
    box.textContent = String(err && err.message ? err.message : err);
    document.body.appendChild(box);
  }

  // ------------------------------------------------------------------ pieces of the screen
  function cardHtml(v, extraClass = '', style = '') {
    const classes = ['card', 't-' + v.type, extraClass];
    if (v.text.length > 40) classes.push('long');
    if (v.junk) classes.push('junk');
    else if (!v.usable) classes.push('greyed');
    if (v.locked) classes.push('locked');
    if (v.playable) classes.push('playable');
    const short = ui.run && ui.run.fight && !v.junk && v.cost > ui.run.fight.nerve;
    let stamp = '';
    if (v.locked) stamp = '<div class="stamp">GRABBED</div>';
    else if (!v.junk && !v.usable) stamp = `<div class="stamp">${v.use === 'street' ? 'STREET ONLY' : 'INTERROGATION ONLY'}</div>`;
    const useLabel = { street: 'STREET', interrogation: 'INTERROGATION', both: 'BOTH', none: 'JUNK' }[v.use];
    return `<div class="${classes.join(' ')}" data-uid="${v.uid ?? ''}" style="${style}">
      ${v.junk ? '' : `<div class="cost${short ? ' short' : ''}">${v.cost}</div>`}
      <div class="nm">${esc(v.name)}</div>
      <div class="ty">${esc(v.type.toUpperCase())}${v.tag ? ` <span class="chip">${esc(v.tag.toUpperCase())}</span>` : ''}</div>
      <div class="art">${esc(v.type.toUpperCase())}</div>
      <div class="tx">${esc(v.text)}</div>
      <div class="use">${useLabel}</div>
      ${stamp}
    </div>`;
  }

  // A card on the reward screen (not in any fight yet).
  function rewardCardView(id, i) {
    const d = DATA.cards[id];
    return { uid: 'r' + i, id, name: d.name, type: d.type, cost: d.cost, use: d.use, tag: d.tag || null,
      text: R.cardText(DATA, id), junk: false, usable: true, locked: false, playable: true };
  }

  function hudHtml() {
    const run = ui.run;
    const f = run.fight;
    const showFight = run.screen === 'fight';
    const pips = showFight ? Array.from({ length: DATA.run.nervePerTurn }, (_, i) => `<span class="pip${i < f.nerve ? ' on' : ''}"></span>`).join('') : '';
    const lawyer = f && f.enemy.countdown !== null && run.screen === 'fight'
      ? `<span class="lawyer">LAWYER IN ${f.enemy.countdown} TURN${f.enemy.countdown === 1 ? '' : 'S'}</span>` : '';
    return `<div class="hud">
      <span class="clock${run.time <= 20 ? ' low' : ''}" id="clock">⏱ ${run.time} min <small>until dawn</small></span>
      ${showFight ? `<span>Nerve <span class="pips">${pips}</span> ${f.nerve}/${DATA.run.nervePerTurn}</span>` : ''}
      ${showFight ? `<span class="calm">Calm ${f.calm}</span>` : ''}
      ${showFight ? `<span>Turn ${f.turn}</span>` : ''}
      ${lawyer}
      <span class="spacer"></span>
      <span class="dev-only dev-info">Guilt ${run.guilt} · seed ${run.seed}</span>
      <button class="dev-btn" data-act="dev" title="Developer view: shows hidden Guilt">dev</button>
    </div>`;
  }

  function intentHtml(style) {
    const run = ui.run;
    const f = run.fight;
    const en = f.enemy;
    if (run.screen !== 'fight') return '';
    const move = enemyDef().moves[en.nextMove];
    const loss = move.effects.filter((e) => e.do === 'loseTime').reduce((s, e) => s + e.amount, 0);
    let after = '';
    if (en.cancelled) after = 'Caught — it won\'t happen.';
    else if (loss) {
      const real = Math.max(0, loss - f.calm);
      after = f.calm ? `After your Calm: −${real} min` : `You'll lose ${loss} min`;
    }
    return `<div class="intent${en.cancelled ? ' caught' : ''}" style="${style}">
      <div class="label">NEXT MOVE</div>
      <div class="what">${esc(move.name)}${move.lie && !en.cancelled ? `<span class="lie">${esc(move.lie.toUpperCase())} LIE</span>` : ''}</div>
      <div>${esc(R.moveText(DATA, f.enemyId, en.nextMove))}</div>
      ${after ? `<div class="after">${esc(after)}</div>` : ''}
    </div>`;
  }

  function enemyInfoHtml(style) {
    const f = ui.run.fight;
    const e = enemyDef();
    const en = f.enemy;
    return `<div class="enemy-info" style="${style}">
      <div class="name">${esc(e.name)}</div>
      <div class="bar"><div class="fill" style="width:${(100 * en.hp) / en.max}%"></div><div class="txt">${e.stat} ${en.hp}/${en.max}</div></div>
      ${en.shield > 0 ? `<span class="shield">ALIBI · blocks next ${en.shield}</span>` : ''}
    </div>`;
  }

  function streetSceneHtml() {
    const f = ui.run.fight;
    const down = f.enemy.hp <= 0;
    return `<div class="scene street" id="scene">
      <div class="bldg" style="left:30px;width:180px;height:260px"></div>
      <div class="bldg" style="left:240px;width:140px;height:200px"></div>
      <div class="bldg" style="left:560px;width:220px;height:300px"></div>
      <div class="bldg" style="left:800px;width:150px;height:230px"></div>
      <div class="lamp"></div>
      <div class="ground"></div>
      <div class="figure detective" id="you"><div class="hat"></div><div class="head"></div><div class="body"></div><div class="tag">DETECTIVE</div></div>
      <div class="figure thug${down ? ' down' : ''}" id="foe"><div class="head"></div><div class="body"></div><div class="tag">${esc(enemyDef().name.toUpperCase())}</div></div>
      ${f.calm ? `<div class="shield" style="position:absolute;left:150px;top:118px;background:var(--teal);color:#000">CALM ${f.calm}</div>` : ''}
      ${enemyInfoHtml('left:630px;top:16px')}
      ${intentHtml('left:300px;top:20px')}
      ${handHtml('street')}
    </div>`;
  }

  function interroSceneHtml() {
    const f = ui.run.fight;
    const en = f.enemy;
    return `<div class="scene interro" id="scene">
      <div class="wall-line"></div>
      <div class="lamp-cord"></div><div class="lamp-shade"></div>
      ${en.countdown !== null && ui.run.screen === 'fight'
        ? `<div class="lawyer-sign">LAWYER ARRIVES IN<b>${en.countdown}</b>TURN${en.countdown === 1 ? '' : 'S'}</div>` : ''}
      <div class="figure suspect" id="foe"><div class="head"></div><div class="body"></div><div class="tag">${esc(enemyDef().name.toUpperCase())}</div></div>
      <div class="table"><div class="box-label">TABLE</div></div>
      <div class="light"></div>
      ${enemyInfoHtml('left:330px;top:14px')}
      ${intentHtml('left:640px;top:110px')}
      ${handHtml('interro')}
    </div>`;
  }

  // The cards in your hand. Street: a row along the bottom.
  // Interrogation: a fan held by two hands, seen from your own eyes.
  function handHtml(mode) {
    const run = ui.run;
    if (run.screen !== 'fight') return '<div class="hand"></div>';
    const cards = run.fight.hand.map((c) => R.cardView(run, c));
    const n = cards.length;
    let html = '';
    if (mode === 'street') {
      const step = Math.min(140, 880 / Math.max(n, 1));
      const startX = 480 - ((n - 1) * step) / 2 - 64;
      cards.forEach((v, i) => {
        html += cardHtml(v, '', `left:${startX + i * step}px;top:452px;z-index:${10 + i}`);
      });
    } else {
      const step = Math.min(104, 700 / Math.max(n, 1));
      const cx = 480;
      const startX = cx - ((n - 1) * step) / 2 - 64;
      cards.forEach((v, i) => {
        const off = i - (n - 1) / 2;
        const rot = off * 6;
        const drop = off * off * 5;
        html += cardHtml(v, '', `left:${startX + i * step}px;top:${430 + drop}px;transform:rotate(${rot}deg);z-index:${10 + i}`);
      });
      const leftEdge = startX;
      const rightEdge = startX + (n - 1) * step + 128;
      html += `<div class="handbox" style="left:${leftEdge - 70}px;top:575px;transform:rotate(18deg)"><div class="box-label">LEFT HAND</div></div>`;
      html += `<div class="handbox" style="left:${rightEdge - 80}px;top:575px;transform:rotate(-18deg)"><div class="box-label">RIGHT HAND</div></div>`;
      html += `<div class="thumb" style="left:${leftEdge + 6}px;top:612px;transform:rotate(30deg)"></div>`;
      html += `<div class="thumb" style="left:${rightEdge - 40}px;top:612px;transform:rotate(-30deg)"></div>`;
    }
    return `<div class="hand">${html}</div>`;
  }

  function sideHtml() {
    const run = ui.run;
    const f = run.fight;
    const inFight = run.screen === 'fight';
    const logHtml = run.log.map((l) => `<div class="${l.kind}">${esc(l.text)}</div>`).join('');
    return `<div class="side">
      <h3>CASE NOTES</h3>
      <div class="log" id="log">${logHtml}</div>
      <div class="controls">
        <div class="piles">
          <button class="pile" data-act="pile" data-pile="draw">Draw<b>${inFight ? f.draw.length : '–'}</b></button>
          <button class="pile" data-act="pile" data-pile="discard">Discard<b>${inFight ? f.discard.length : '–'}</b></button>
          <button class="pile" data-act="pile" data-pile="deck">Deck<b>${run.deck.length}</b></button>
        </div>
        <button class="end-turn" data-act="end" ${inFight && !ui.busy ? '' : 'disabled'}>END TURN</button>
      </div>
    </div>`;
  }

  function overlayHtml() {
    const run = ui.run;
    if (ui.screen === 'title') {
      return `<div class="overlay">
        <h1>NOIR DECK</h1>
        <p>Prototype 1 — the card fight</p>
        <p>One street fight. One new card. One interrogation.<br>You have ${DATA.run.startMinutes} minutes until dawn.</p>
        <p style="font-size:14px;color:var(--fog);margin-top:18px">Click a card to play it. Nerve pays for cards. Calm stops minutes from being lost this turn.<br>The enemy's next move is always shown. Street cards don't work in interrogations, and the other way round.</p>
        <button class="big-btn" data-act="start">START</button>
      </div>`;
    }
    if (ui.pileView) {
      const f = run.fight;
      const list = ui.pileView === 'deck' ? run.deck : f ? f[ui.pileView] : [];
      const counts = {};
      for (const c of list) counts[c.id] = (counts[c.id] || 0) + 1;
      const rows = Object.entries(counts).sort((a, b) => DATA.cards[a[0]].name.localeCompare(DATA.cards[b[0]].name))
        .map(([id, n]) => `<li>${n} × ${esc(DATA.cards[id].name)} <span style="color:var(--fog)">(${esc(DATA.cards[id].type)})</span></li>`).join('');
      const title = { draw: 'Draw pile (in no particular order)', discard: 'Discard pile', deck: 'Your whole deck' }[ui.pileView];
      return `<div class="overlay" data-act="close">
        <div class="pile-list"><h2>${title}</h2><ul>${rows || '<li>Empty.</li>'}</ul>
        <div style="text-align:center"><button class="small-btn" data-act="close">Close</button></div></div>
      </div>`;
    }
    if (run.screen === 'reward') {
      const cards = run.reward.choices.map((id, i) => cardHtml(rewardCardView(id, i), '', '').replace('class="card', `data-pick="${i}" class="card`)).join('');
      return `<div class="overlay">
        <h2>${esc(run.lastFightWon || 'He')} goes down.</h2>
        <p>Pick one card to add to your deck. ${run.time} minutes until dawn.</p>
        <div class="row">${cards}</div>
        <button class="small-btn" data-act="skip">Skip — take nothing</button>
      </div>`;
    }
    if (run.screen === 'won' || run.screen === 'lost') {
      return `<div class="overlay">
        <h1 style="color:${run.screen === 'won' ? 'var(--paper)' : 'var(--red)'}">${esc(run.result.title)}</h1>
        <p>${esc(run.result.line)}</p>
        <div class="stats">
          ${run.screen === 'won' ? 'YOU WIN' : 'YOU LOSE'} · ${run.time} min left · ${run.stats.turns} turns · ${run.stats.cardsPlayed} cards played
          <br><span class="dev-only">Hidden Guilt: ${run.guilt} · seed ${run.seed}</span>
        </div>
        <button class="big-btn" data-act="again">PLAY AGAIN</button>
      </div>`;
    }
    return '';
  }

  // ------------------------------------------------------------------ drawing everything
  function render() {
    document.body.classList.toggle('dev', ui.dev);
    const run = ui.run;
    if (!run) { stage.innerHTML = overlayHtml(); return; }
    const scene = !run.fight ? '<div class="scene"></div>' : run.fight.kind === 'street' ? streetSceneHtml() : interroSceneHtml();
    stage.innerHTML = hudHtml() + scene + sideHtml() + overlayHtml();
    const log = document.getElementById('log');
    if (log) log.scrollTop = log.scrollHeight;
  }

  // Little effects after something happens: numbers floating up, shakes.
  function afterEffects(before) {
    const run = ui.run;
    if (!run.fight || !before) return;
    const scene = document.getElementById('scene');
    const foe = document.getElementById('foe');
    if (before.fightId === run.fight.enemyId && run.fight.enemy.hp < before.hp && foe && scene) {
      foe.classList.add('shake');
      floatText(scene, `−${before.hp - run.fight.enemy.hp}`, 'dmg', foe.offsetLeft + foe.offsetWidth / 2 - 20, foe.offsetTop + 40);
    }
    if (run.time < before.time) {
      const you = document.getElementById('you');
      if (you) you.classList.add('shake');
      floatText(stage, `−${before.time - run.time} min`, 'time', 60, 60);
    }
  }
  function floatText(parent, text, kind, x, y) {
    const el = document.createElement('div');
    el.className = 'float ' + kind;
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    parent.appendChild(el);
  }
  function toast(text) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    stage.appendChild(el);
    setTimeout(() => el.remove(), 1700);
  }
  function snapshot() {
    const run = ui.run;
    return run && run.fight ? { hp: run.fight.enemy.hp, time: run.time, fightId: run.fight.enemyId } : null;
  }

  // ------------------------------------------------------------------ actions
  function newGame() {
    ui.run = R.newRun(DATA, seedFromUrl());
    ui.screen = 'game';
    ui.pileView = null;
    ui.busy = false;
    render();
  }

  function onPlay(uid) {
    if (ui.busy) return;
    const before = snapshot();
    const res = R.playCard(ui.run, uid);
    if (!res.ok) {
      const el = stage.querySelector(`.card[data-uid="${uid}"]`);
      if (el) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); }
      toast(res.why);
      return;
    }
    render();
    afterEffects(before);
  }

  function onEndTurn() {
    if (ui.busy || ui.run.screen !== 'fight') return;
    ui.busy = true;
    const foe = document.getElementById('foe');
    if (foe && !ui.run.fight.enemy.cancelled) foe.classList.add(ui.run.fight.kind === 'street' ? 'lunge' : 'lean');
    const btn = stage.querySelector('.end-turn');
    if (btn) btn.disabled = true;
    setTimeout(() => {
      const before = snapshot();
      R.endTurn(ui.run);
      ui.busy = false;
      render();
      afterEffects(before);
    }, 450);
  }

  stage.addEventListener('click', (ev) => {
    const pick = ev.target.closest('[data-pick]');
    if (pick) { R.pickReward(ui.run, Number(pick.dataset.pick)); render(); return; }
    const card = ev.target.closest('.card[data-uid]');
    if (card && ui.run && ui.run.screen === 'fight' && !ui.pileView) { onPlay(Number(card.dataset.uid)); return; }
    const actEl = ev.target.closest('[data-act]');
    if (!actEl) return;
    const act = actEl.dataset.act;
    if (act === 'start' || act === 'again') newGame();
    else if (act === 'end') onEndTurn();
    else if (act === 'skip') { R.skipReward(ui.run); render(); }
    else if (act === 'pile') { ui.pileView = actEl.dataset.pile; render(); }
    else if (act === 'close') { if (ev.target === actEl) { ui.pileView = null; render(); } }
    else if (act === 'dev') {
      ui.dev = !ui.dev;
      try { localStorage.setItem('noirDeckDev', ui.dev ? '1' : '0'); } catch { /* storage blocked: the toggle still works this session */ }
      document.body.classList.toggle('dev', ui.dev);
    }
  });

  // Keyboard: E ends the turn, Escape closes the pile view.
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && ui.pileView) { ui.pileView = null; render(); }
    if ((ev.key === 'e' || ev.key === 'E') && ui.run && ui.run.screen === 'fight' && !ui.pileView) onEndTurn();
  });

  // ------------------------------------------------------------------ start
  window.addEventListener('resize', fitStage);
  window.addEventListener('error', (e) => showError(e.error || e.message));
  try {
    if (!DATA) throw new Error('data.js did not load. Check it for a typo (a missing comma or quote mark).');
    R.checkData(DATA);
    fitStage();
    render();
  } catch (err) {
    showError(err);
  }
})();
