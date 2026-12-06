// ============================================================================
//  DARKROOM — PROTOTYPE 1 — THE SCREEN (drawing and clicks)
// ============================================================================
//  This file only shows things and passes clicks on. Every rule lives in
//  engine.js and every number in data.js.
//
//  How it works: after every click the whole screen is drawn again from the
//  current state of the run (see render() near the bottom). Anything clickable
//  carries a data-act="..." label, and onClick() decides what each label does.
//  Everything is a placeholder box with text: no images, no sound.
// ============================================================================

(function () {
  'use strict';

  var E = window.DarkroomEngine;
  var DATA = window.DARKROOM_DATA;
  var stage = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var toastEl = document.getElementById('toast');

  // ------------------------------------------------------------ test panel settings
  // Remembered between visits if the browser allows it.
  var settings = { nerve: null, draw: null, showGuilt: false };
  function loadSettings() {
    try {
      var saved = JSON.parse(window.localStorage.getItem('darkroom-p1-test-panel') || '{}');
      if (saved && typeof saved === 'object') {
        settings.nerve = saved.nerve || null;
        settings.draw = saved.draw || null;
        settings.showGuilt = !!saved.showGuilt;
      }
    } catch (err) { /* no storage: the panel still works for this visit */ }
    if (DATA.rules.nerveOptions.indexOf(settings.nerve) < 0) settings.nerve = DATA.rules.nervePerTurn;
    if (DATA.rules.drawOptions.indexOf(settings.draw) < 0) settings.draw = DATA.rules.cardsDrawn;
  }
  function saveSettings() {
    try { window.localStorage.setItem('darkroom-p1-test-panel', JSON.stringify(settings)); } catch (err) { /* fine */ }
  }

  // ------------------------------------------------------------ what the screen remembers
  var ui = {
    run: null,          // the run being played (null = title screen)
    overlay: null,      // 'log' | 'draw' | 'discard' | 'burned' | 'deck' | 'panel' | 'choice'
    choice: null,       // { uid, info } while the cancel-or-tear-down question is up
    burning: false,     // the lighter is lit: the next card clicked burns
    seedText: '',       // what is typed in the seed box
  };

  function seedFromAddress() {
    var m = /[?&]seed=(\d+)/.exec(window.location.search || '');
    return m ? m[1] : '';
  }

  // ------------------------------------------------------------ small helpers
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function fitStage() {
    var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transformOrigin = '0 0';
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = (window.innerWidth - 1280 * s) / 2 + 'px';
    stage.style.top = (window.innerHeight - 720 * s) / 2 + 'px';
  }
  function showError(err) {
    var box = document.createElement('div');
    box.className = 'error';
    box.textContent = String(err && err.message ? err.message : err);
    document.body.appendChild(box);
  }
  var toastTimer = null;
  function toast(html, ms) {
    toastEl.innerHTML = html;
    toastEl.className = 'show';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = ''; }, ms || 1800);
  }
  function hideToast() { clearTimeout(toastTimer); toastEl.className = ''; }
  function statName(kind) { return kind === 'street' ? 'Grit' : 'Composure'; }
  var SIDE_NAMES = { street: 'STREET', interrogation: 'INTERROGATION', both: 'BOTH', none: '' };

  // ------------------------------------------------------------ one card
  // v comes from engine.cardView(). The card is a placeholder box laid out like
  // the real template: cost stamp, name, photo window, type line, rules.
  function cardHtml(v, attrs, extraClass) {
    var cls = 'card p-' + v.paper + ' s-' + v.worksIn +
      (v.dirty ? ' dirty' : '') + (v.junk ? ' junk' : '') +
      (v.usable ? '' : ' unusable') + (v.playable ? '' : ' cant') + (extraClass ? ' ' + extraClass : '');
    if (v.junk) {
      return '<div class="' + cls + '" ' + (attrs || '') + '><div class="paper">' +
        '<div class="c-name">' + esc(v.name) + '</div><div class="c-text">' + esc(v.text) + '</div></div></div>';
    }
    var stamps = v.keywords.map(function (k) { return '<span class="stamp">[' + esc(k.toUpperCase()) + ']</span>'; }).join('');
    return '<div class="' + cls + '" ' + (attrs || '') + '><div class="paper">' +
      '<div class="c-top"><span class="c-cost' + (v.cost < v.baseCost ? ' cheaper' : '') + '">[' + v.cost + ']</span>' +
      '<span class="c-name">' + esc(v.name) + '</span></div>' +
      (v.paper === 'casefile' ? '<div class="c-file">FILE NO ____ / DATE ____</div>' : '') +
      '<div class="c-photo">' + (v.tag ? '<span class="tag">' + esc(v.tag) + '</span>' : '') + '</div>' +
      '<div class="c-type">' + esc(v.type) + stamps + '</div>' +
      '<div class="c-text">' + esc(v.text) + '</div>' +
      '<div class="c-side">' + SIDE_NAMES[v.worksIn] + '</div>' +
      '</div>' + (v.locked ? '<div class="c-lock">GRABBED</div>' : '') + '</div>';
  }
  // A card that isn't in the hand (reward offers, pile lists).
  function looseCardHtml(run, id, attrs) {
    return cardHtml(E.cardView(run, { uid: 0, id: id }), attrs);
  }

  // ------------------------------------------------------------ test panel
  function optionButtons(act, options, current) {
    return options.map(function (n) {
      return '<button class="btn small' + (n === current ? ' on' : '') + '" data-act="' + act + '" data-n="' + n + '">' + n + '</button>';
    }).join('');
  }
  function panelHtml(midRun) {
    return '<div class="panel"><h3>TEST PANEL</h3>' +
      '<div class="row"><span class="what">Nerve each turn</span>' + optionButtons('set-nerve', DATA.rules.nerveOptions, settings.nerve) + '</div>' +
      '<div class="row"><span class="what">Cards drawn each turn</span>' + optionButtons('set-draw', DATA.rules.drawOptions, settings.draw) + '</div>' +
      '<div class="row"><span class="what">Show Guilt</span>' +
      '<button class="btn small' + (settings.showGuilt ? '' : ' on') + '" data-act="set-guilt" data-n="0">Off</button>' +
      '<button class="btn small' + (settings.showGuilt ? ' on' : '') + '" data-act="set-guilt" data-n="1">On</button></div>' +
      '<div class="note">' + (midRun
        ? 'Nerve and cards drawn are set between runs: a change here starts with your next run. Show Guilt switches right away.'
        : 'These are for testing. The game is tuned for 3 Nerve and 5 cards.') + '</div></div>';
  }

  // ------------------------------------------------------------ title
  function titleHtml() {
    return '<div class="title-wrap">' +
      '<h1>DARKROOM</h1><div class="sub">Prototype 1 · one street fight, one interrogation</div>' +
      '<p>Your health is time. Every hit costs minutes off the night; lose ' + DATA.rules.knockoutMinutes +
      ' in one fight and you are knocked out. Beat the dock thug, pick a card, then break Felix Moreau before he walks.</p>' +
      '<div class="rowbtns"><button class="btn" data-act="start">Start the night</button></div>' +
      '<div class="rowbtns"><span class="label">Seed (leave empty for a random night)</span>' +
      '<input class="seedbox" id="seedbox" type="text" inputmode="numeric" maxlength="10" value="' + esc(ui.seedText) + '" placeholder="random"></div>' +
      panelHtml(false) +
      '</div>';
  }

  // ------------------------------------------------------------ fight
  function clockHtml(run) {
    var f = run.fight;
    var m = ((run.clock % 720) + 720) % 720;
    var hourAngle = (m / 60) * 30;
    var minuteAngle = (m % 60) * 6;
    var hit = E.nextHit(run);
    var ko = DATA.rules.knockoutMinutes;
    var danger = f.minutesLost + hit >= ko || f.minutesLost >= ko * 0.75;
    return '<div class="clock">' +
      '<div class="calm' + (f.calm ? '' : ' zero') + '" title="Calm: minutes of his next hit you will not lose. Resets every turn.">' + f.calm + '<small>CALM</small></div>' +
      '<div class="face"><div class="hand h" style="transform:rotate(' + hourAngle + 'deg)"></div><div class="hand m" style="transform:rotate(' + minuteAngle + 'deg)"></div></div>' +
      '<div class="hit' + (hit ? '' : ' none') + '" title="Minutes his shown move will cost you, after Calm.">[-' + hit + ']<small>NEXT HIT</small></div>' +
      '<div class="time">' + esc(E.clockText(run.clock).toUpperCase()) + '</div>' +
      '<div class="lost' + (danger ? ' danger' : '') + '" title="Minutes lost in this fight. At ' + ko + ' you are knocked out. The 3 minutes at the end of each turn do not count.">' +
      '<div class="bar"><i style="width:' + Math.min(100, (100 * f.minutesLost) / ko) + '%"></i></div>' +
      '<div class="txt">LOST THIS FIGHT ' + f.minutesLost + ' / ' + ko + '</div></div>' +
      '</div>';
  }

  function slipHtml(run) {
    var v = E.moveView(run, 0);
    if (!v) return '';
    var kind = v.lie ? 'HE IS ABOUT TO LIE' : v.stall ? 'HE IS ABOUT TO STALL' : 'HE IS ABOUT TO';
    var body;
    if (v.cancelled) {
      kind = 'CAUGHT';
      body = '<div class="s-name">' + esc(v.name) + '</div><div class="s-text">Cancelled. He does nothing this turn.</div>';
    } else if (v.lie) {
      body = '<div class="s-name">' + esc(v.name) + ' <span class="tag">' + esc(v.lie) + '</span></div>' +
        '<div class="s-text">BLOCKS <span class="tagnum">' + v.block + '</span> once told</div>';
    } else {
      body = '<div class="s-name">' + esc(v.name) + '</div><div class="s-text">' + esc(v.text) + '</div>';
    }
    return '<div class="slip' + (v.lie ? ' lie' : '') + (v.cancelled ? ' cancelled' : '') + '"><div class="s-kind">' + kind + '</div>' + body + '</div>';
  }

  function handHtml(run) {
    var f = run.fight;
    var n = f.hand.length;
    var W = 140, area = 950, left0 = 165;
    var step = n > 1 ? Math.min(W + 6, (area - W) / (n - 1)) : 0;
    var start = left0 + (area - (W + step * (n - 1))) / 2;
    var html = '<div class="hand' + (ui.burning ? ' burning' : '') + '">';
    f.hand.forEach(function (c, i) {
      var off = i - (n - 1) / 2;
      var style = 'left:' + Math.round(start + i * step) + 'px;top:' + Math.round(500 + off * off * 1.5) + 'px;--rot:' + (off * 2.2).toFixed(1) + 'deg;z-index:' + (10 + i);
      html += cardHtml(E.cardView(run, c), 'data-act="card" data-uid="' + c.uid + '" style="' + style + '"');
    });
    return html + '</div>';
  }

  function fightHtml(run) {
    var f = run.fight;
    var en = f.enemy;
    var def = DATA.enemies[f.enemyId];
    var lighter = E.lighterLeft(run) > 0;
    var html = '';

    // top left: the keepsake, the notebook
    html += '<button class="box keepsake' + (lighter ? '' : ' spent') + (ui.burning ? ' armed' : '') + '" data-act="lighter" ' +
      'title="The lighter: once per fight, burn a card from your hand (gone until the fight ends).">' +
      '<div class="k-name">LIGHTER</div><div class="k-box"></div><div class="k-do">' + (lighter ? (ui.burning ? 'PICK A CARD' : 'BURN IT') : 'SPENT') + '</div></button>';
    html += '<button class="btn small testtab" data-act="open" data-what="panel">Test panel</button>';
    var last = run.log.slice(-3);
    html += '<button class="box notebook" data-act="open" data-what="log">' +
      '<div class="n-head"><span class="label">Notebook</span><span class="label">click to open</span></div>' +
      last.map(function (l) { return '<div class="n-line l-' + l.kind + '">' + esc(l.text) + '</div>'; }).join('') + '</button>';

    // top centre: the clock.  top right: the place
    html += clockHtml(run);
    html += '<div class="place"><div class="p-name">' + esc(def.place) + '</div></div>';
    if (settings.showGuilt) html += '<div class="guilt">GUILT ' + run.guilt + ' (test panel)</div>';

    // the two figures
    html += '<div class="box figure kessler"><span>KESSLER</span></div>';
    html += '<div class="box figure suspect"><span>' + esc(def.name.toUpperCase()) + '</span></div>';
    html += slipHtml(run);
    var pct = Math.max(0, (100 * en.hp) / en.max);
    html += '<div class="nameplate"><span class="n-name">' + esc(def.name) + '</span>' +
      '<div class="strip"><i style="width:' + pct + '%"></i></div>' +
      '<div class="strip-num">' + statName(f.kind).toUpperCase() + ' ' + en.hp + ' / ' + en.max + '</div></div>';

    // told lies: red bubbles, oldest on top (the oldest soaks up damage first)
    if (en.told.length) {
      html += '<div class="told"><div class="label">Told lies · oldest blocks first</div>' +
        en.told.map(function (l) {
          return '<div class="bubble">' + esc(l.name) + ' ' + (l.tag ? '<span class="tag">' + esc(l.tag) + '</span>' : '') +
            '<small>blocks ' + l.left + ' more damage</small></div>';
        }).join('') + '</div>';
    }

    // right edge: what Press pass showed, the lawyer, lies caught
    var side = '';
    if (en.revealed > 0) {
      side += '<div class="group"><div class="label">After that</div>';
      for (var a = 1; a <= en.revealed; a++) {
        var pv = E.moveView(run, a);
        if (pv) side += '<span class="peek' + (pv.lie ? ' lie' : '') + '">' + a + '. ' + esc(pv.name) + '</span>';
      }
      side += '</div>';
    }
    if (en.countdown !== null) {
      side += '<div class="group lawyer"><div class="label">Lawyer arrives in</div><div class="big">' + en.countdown + (en.countdown === 1 ? ' TURN' : ' TURNS') + '</div></div>';
    }
    if (def.crackAt) {
      side += '<div class="group"><div class="label">Lies caught</div><div class="big">' + en.caught + ' / ' + def.crackAt + '</div></div>';
    }
    html += '<div class="case">' + side + '</div>';

    // beside Kessler: echoes waiting (photo negative), Habits in play
    var notes = '';
    var waiting = f.echoNext.map(function (g) { return DATA.cards[g.id].name; });
    f.pendingEchoOther.forEach(function (id) { waiting.push(DATA.cards[id].name + ': your last other card'); });
    if (waiting.length) {
      notes += '<div class="group"><div class="label">Echoes next turn</div>' +
        waiting.map(function (n) { return '<span class="ghost">' + esc(n) + '</span>'; }).join('') + '</div>';
    }
    if (f.habits.length) {
      notes += '<div class="group"><div class="label">Habits in play</div>' +
        f.habits.map(function (c) { return '<span class="chip habit" title="' + esc(E.cardText(DATA, c.id)) + '">' + esc(DATA.cards[c.id].name) + '</span>'; }).join('') + '</div>';
    }
    html += '<div class="side-notes">' + notes + '</div>';

    // under Kessler: Nerve as matches, and the turn's counters
    var matches = '';
    for (var i = 0; i < run.nervePerTurn; i++) matches += '<span class="match' + (i < f.nerve ? '' : ' spent') + '"></span>';
    html += '<div class="me"><span class="label">Nerve</span><span class="matches">' + matches + '</span><span class="num">' + f.nerve + '</span>' +
      '<span class="chip">TURN ' + f.turn + '</span>' +
      (f.edge ? '<span class="chip" title="Every hit deals this much more.">EDGE +' + f.edge + '</span>' : '') +
      (f.strikes ? '<span class="chip">STRIKES THIS TURN ' + f.strikes + '</span>' : '') + '</div>';

    // bottom: piles, END TURN, the hand
    html += '<button class="box pile draw" data-act="open" data-what="draw"><div class="p-n">' + f.draw.length + '</div><div class="label">Draw pile</div></button>';
    if (f.burned.length) html += '<button class="box pile burned" data-act="open" data-what="burned"><div class="label">Burned ' + f.burned.length + '</div></button>';
    html += '<button class="endturn" data-act="end">END TURN</button>';
    html += '<button class="box pile discard" data-act="open" data-what="discard"><div class="p-n">' + f.discard.length + '</div><div class="label">Discard</div></button>';
    if (ui.burning) html += '<div class="banner">Click the card to burn. Click the lighter again to put it away.</div>';
    html += handHtml(run);
    return html;
  }

  // ------------------------------------------------------------ reward, knockout notice, summary
  function rewardHtml(run) {
    return '<div class="center"><h2>Pick one</h2>' +
      '<p>You won the fight. One of these joins your deck for the rest of the night. There is no skipping.</p>' +
      '<div class="offers">' + run.reward.choices.map(function (id, i) {
        return '<div class="slot" data-act="reward" data-n="' + i + '">' + looseCardHtml(run, id) + '</div>';
      }).join('') + '</div>' +
      '<div class="rowbtns"><button class="btn small" data-act="open" data-what="deck">Your deck</button>' +
      '<button class="btn small" data-act="open" data-what="log">Notebook (the reward rolls)</button></div></div>';
  }

  function betweenHtml(run) {
    var b = run.between;
    return '<div class="center"><h2 class="redtext">Knocked out</h2>' +
      '<p>' + esc(b.enemy) + ' put you on the ground: <span class="redtext">' + b.minutesLost + ' minutes</span> lost in one fight.</p>' +
      '<p>No reward. You come to ' + b.jump + ' minutes later, at <b>' + esc(E.clockText(b.to)) + '</b>. The night goes on.</p>' +
      '<div class="rowbtns"><button class="btn" data-act="continue">Get up</button>' +
      '<button class="btn small" data-act="open" data-what="log">Notebook</button></div></div>';
  }

  var RESULT_TEXT = {
    street: { won: 'Won', knockout: 'Knocked out' },
    interrogation: { won: 'He broke', cracked: 'He cracked (caught lying)', knockout: 'Knocked out: he walked', lawyer: 'His lawyer came: he walked' },
  };
  function summaryHtml(run) {
    var won = run.outcome === 'won';
    var lies = run.results.reduce(function (s, r) { return s + r.liesCaught; }, 0);
    var rows = run.results.map(function (r) {
      var bad = r.result === 'knockout' || r.result === 'lawyer';
      return '<tr><td>' + esc(r.name) + '</td><td' + (bad ? ' class="redtext"' : '') + '>' + esc(RESULT_TEXT[r.kind][r.result] || r.result) + '</td>' +
        '<td>' + r.minutesLost + ' min</td><td>' + r.turns + '</td><td>' + esc(E.clockText(r.clock)) + '</td></tr>';
    }).join('');
    var facts = [
      ['Clock at the end', E.clockText(run.clock)],
      ['Card picked', run.picked ? DATA.cards[run.picked].name : 'None (no reward)'],
      ['Lies caught', lies],
      ['Wounds taken', run.woundsTaken],
      ['Seed', run.seed],
      ['Nerve / cards drawn', run.nervePerTurn + ' / ' + run.cardsDrawn],
    ];
    if (settings.showGuilt) facts.push(['Guilt (test panel)', '<span class="redtext">' + run.guilt + '</span>']);
    facts = facts.map(function (f) { return [f[0], /^<span/.test(String(f[1])) ? f[1] : esc(f[1])]; });
    return '<div class="center"><h2>' + (won ? 'Case closed' : 'He walks') + '</h2>' +
      '<div class="sheet"><table><tr><th>Fight</th><th>Result</th><th>Minutes lost</th><th>Turns</th><th>Clock after</th></tr>' + rows + '</table>' +
      '<div class="facts">' + facts.map(function (f) { return '<div><span>' + f[0] + '</span><span>' + f[1] + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="rowbtns"><button class="btn" data-act="again">Play again</button>' +
      '<button class="btn small" data-act="replay">Replay this seed</button>' +
      '<button class="btn small" data-act="open" data-what="log">Notebook</button>' +
      '<button class="btn small" data-act="title">Title</button></div>' +
      panelHtml(false) + '</div>';
  }

  // ------------------------------------------------------------ pop-ups
  function pileHtml(run, title, cards, note) {
    var counts = {};
    cards.forEach(function (c) { counts[c.id] = (counts[c.id] || 0) + 1; });
    var ids = Object.keys(counts).sort(function (a, b) { return DATA.cards[a].name < DATA.cards[b].name ? -1 : 1; });
    return '<div class="pop"><h3>' + title + ' · ' + cards.length + '</h3>' +
      '<div class="body"><div class="pilegrid">' + (ids.length ? ids.map(function (id) {
        return '<div class="minislot">' + (counts[id] > 1 ? '<span class="count">×' + counts[id] + '</span>' : '') + looseCardHtml(run, id) + '</div>';
      }).join('') : '<span class="label">Empty</span>') + '</div></div>' +
      '<div class="foot"><span class="label">' + (note || '') + '</span><button class="btn small" data-act="close">Close</button></div></div>';
  }

  function overlayHtml(run) {
    var o = ui.overlay;
    if (!o) return '';
    var inner = '';
    if (o === 'panel') {
      inner = '<div class="pop">' + panelHtml(true) + '<div class="foot"><button class="btn small" data-act="close">Close</button></div></div>';
    } else if (o === 'log') {
      inner = '<div class="pop"><h3>Notebook · the whole night so far</h3><div class="body logbook" id="logbook">' +
        run.log.map(function (l) { return '<div class="l-' + l.kind + '">' + esc(l.text) + '</div>'; }).join('') + '</div>' +
        '<div class="foot"><span class="label">Every odds roll is written down here</span><button class="btn small" data-act="close">Close</button></div></div>';
    } else if (o === 'choice') {
      var c = ui.choice.info;
      inner = '<div class="pop"><h3>' + esc(ui.choice.name) + ': which lie?</h3>' +
        '<div class="choice">' +
        '<button class="btn" data-act="choose" data-pick="cancel"><b>Cancel the shown lie</b>He never tells it. +' + c.cancelBonus + ' damage.</button>' +
        '<button class="btn" data-act="choose" data-pick="tear"><b>Tear down a told lie</b>His oldest told ' + esc(c.tag) + ' lie stops blocking. +' + c.tearBonus + ' damage.</button>' +
        '</div><div class="foot"><button class="btn small" data-act="close">Never mind</button></div></div>';
    } else if (o === 'deck') {
      inner = pileHtml(run, 'Your deck', run.deck, '');
    } else if (run.fight) {
      var f = run.fight;
      if (o === 'draw') inner = pileHtml(run, 'Draw pile', f.draw, 'Shown in A to Z order, not the order you will draw them');
      if (o === 'discard') inner = pileHtml(run, 'Discard pile', f.discard, '');
      if (o === 'burned') inner = pileHtml(run, 'Burned', f.burned, 'Gone until the fight ends');
    }
    return inner ? '<div class="veil" data-act="veil">' + inner + '</div>' : '';
  }

  // ------------------------------------------------------------ draw the screen
  function render() {
    var run = ui.run;
    var html;
    if (!run) html = titleHtml();
    else if (run.screen === 'fight') html = fightHtml(run);
    else if (run.screen === 'reward') html = rewardHtml(run);
    else if (run.screen === 'between') html = betweenHtml(run);
    else html = summaryHtml(run);
    if (run || ui.overlay === 'panel') html += overlayHtml(run);
    scene.innerHTML = html;
    if (!run || run.screen !== 'fight') hideToast();   // the notice only belongs to a fight
    var book = document.getElementById('logbook');
    if (book) book.scrollTop = book.scrollHeight;
  }

  // ------------------------------------------------------------ doing things
  function startRun(seed) {
    var s = seed;
    if (s === null || s === undefined || s === '' || isNaN(Number(s))) s = Math.floor(Math.random() * 1e9);
    ui.run = E.newRun(DATA, { seed: Number(s), nerve: settings.nerve, draw: settings.draw });
    ui.overlay = null; ui.choice = null; ui.burning = false;
  }

  // After End turn: say what he did in a short notice (the notebook has it all).
  function reportSince(run, mark) {
    var lines = run.log.slice(mark).filter(function (l) {
      return ['them', 'bad', 'lie', 'good', 'echo', 'hit', 'head'].indexOf(l.kind) >= 0;
    });
    if (!lines.length) return;
    toast(lines.slice(0, 9).map(function (l) {
      return '<div' + (l.kind === 'bad' || l.kind === 'lie' ? ' class="bad"' : '') + '>' + esc(l.text) + '</div>';
    }).join(''), 2600 + 350 * lines.length);
  }

  function clickCard(uid) {
    var run = ui.run;
    if (ui.burning) {
      var r = E.useLighter(run, uid);
      ui.burning = false;
      if (!r.ok) toast(esc(r.why));
      return;
    }
    var card = run.fight.hand.filter(function (c) { return c.uid === uid; })[0];
    var res = E.playCard(run, uid);
    if (res.needChoice) {
      ui.choice = { uid: uid, info: res.choice, name: card ? DATA.cards[card.id].name : 'Evidence' };
      ui.overlay = 'choice';
    } else if (!res.ok) {
      toast(esc(res.why));
    }
  }

  function onClick(ev) {
    var el = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!el || !stage.contains(el)) return;
    var act = el.getAttribute('data-act');
    var run = ui.run;
    var n = Number(el.getAttribute('data-n'));

    hideToast();   // any click clears the last notice
    if (act === 'veil') { if (ev.target !== el) return; act = 'close'; }   // a click on the dark surround closes the pop-up

    if (act === 'start') startRun(ui.seedText);
    else if (act === 'again') startRun(null);
    else if (act === 'replay') startRun(run.seed);
    else if (act === 'title') { ui.run = null; ui.overlay = null; }
    else if (act === 'set-nerve') { settings.nerve = n; saveSettings(); }
    else if (act === 'set-draw') { settings.draw = n; saveSettings(); }
    else if (act === 'set-guilt') { settings.showGuilt = n === 1; saveSettings(); }
    else if (act === 'open') { ui.overlay = el.getAttribute('data-what'); ui.burning = false; }
    else if (act === 'close') { ui.overlay = null; ui.choice = null; }
    else if (act === 'card') clickCard(Number(el.getAttribute('data-uid')));
    else if (act === 'choose') {
      var c = ui.choice;
      ui.overlay = null; ui.choice = null;
      var r = E.playCard(run, c.uid, el.getAttribute('data-pick'));
      if (!r.ok) toast(esc(r.why || 'That can no longer be played.'));
    }
    else if (act === 'lighter') {
      if (E.lighterLeft(run) <= 0) toast('The lighter is spent for this fight.');
      else if (!run.fight.hand.length) toast('No cards in your hand to burn.');
      else ui.burning = !ui.burning;
    }
    else if (act === 'end') {
      ui.burning = false;
      var mark = run.log.length;
      E.endTurn(run);
      reportSince(run, mark);
    }
    else if (act === 'reward') E.pickReward(run, n);
    else if (act === 'continue') E.continueRun(run);
    render();
  }

  // ------------------------------------------------------------ start up
  window.addEventListener('resize', fitStage);
  window.addEventListener('error', function (e) { showError(e.error || e.message); });
  try {
    if (!DATA) throw new Error('data.js did not load. Check it for a typo (a missing comma or quote mark).');
    if (!E) throw new Error('engine.js did not load.');
    E.checkData(DATA);
    loadSettings();
    ui.seedText = seedFromAddress();
    stage.addEventListener('click', onClick);
    stage.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'seedbox') ui.seedText = ev.target.value.replace(/[^0-9]/g, '');
    });
    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && ui.overlay) { ui.overlay = null; ui.choice = null; ui.burning = false; render(); }
    });
    fitStage();
    render();
  } catch (err) {
    showError(err);
  }
})();
