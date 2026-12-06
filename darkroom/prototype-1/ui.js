// ============================================================================
//  DARKROOM — PROTOTYPE 1 — THE SCREEN (drawing, clicks and animation)
// ============================================================================
//  This file only shows things and passes clicks on. Every rule lives in
//  engine.js, every number in data.js, and art.js says which picture goes where.
//
//  How the screen is put together (all inside #stage, 1280 x 720):
//    #set    the backdrop, the two paper puppets, the clock and his name strip.
//            Built once per fight, so the puppets keep breathing between clicks.
//    #hud    everything else: lighter, notebook, his move slip, piles, your hand,
//            and the title / reward / summary screens. Redrawn after every click.
//    #fx     things in flight: a played card, damage stamps, ash.
//    #veil   pop-ups (the notebook, the piles, the test panel).
//
//  How a click becomes animation: the rules run at once and leave a list of
//  "cues" (engine.js: who hit whom, for how much). animate() lays those out on
//  a timeline, and the screen shows the old numbers until each blow lands.
//  Clicking during an animation skips to the end of it.
// ============================================================================

(function () {
  'use strict';

  var E = window.DarkroomEngine;
  var DATA = window.DARKROOM_DATA;
  var SET = window.DARKROOM_SET;
  var ART = window.DARKROOM_ART;
  var stage = document.getElementById('stage');
  var setEl = document.getElementById('set');
  var hudEl = document.getElementById('hud');
  var fxEl = document.getElementById('fx');
  var veilEl = document.getElementById('veil');
  var toastEl = document.getElementById('toast');

  // ------------------------------------------------------------ test panel settings
  // Remembered between visits if the browser allows it.
  var settings = { nerve: null, draw: null, showGuilt: false, motion: true };
  function loadSettings() {
    try {
      var saved = JSON.parse(window.localStorage.getItem('darkroom-p1-test-panel') || '{}');
      if (saved && typeof saved === 'object') {
        settings.nerve = saved.nerve || null;
        settings.draw = saved.draw || null;
        settings.showGuilt = !!saved.showGuilt;
        settings.motion = saved.motion !== false;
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
    runNo: 0,           // counts runs, so a replayed fight gets a fresh set
    overlay: null,      // 'log' | 'draw' | 'discard' | 'burned' | 'deck' | 'panel' | 'choice'
    choice: null,       // { uid, info } while the cancel-or-tear-down question is up
    burning: false,     // the lighter is lit: the next card clicked burns
    seedText: '',       // what is typed in the seed box
    setKey: null,       // which backdrop and puppets are built in #set
    lag: null,          // while an animation runs: the numbers the screen still shows
    line: null,         // the timeline that is running
    flying: {},         // cards on their way to the spike (uid: true)
    dealNext: false,    // deal the hand in with the next draw of the screen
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
  // The headline font only has letters and digits; the label font has no accents.
  function plain(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, ' ').replace(/ +/g, ' ').trim();
  }
  function label(s) { return esc(plain(s).toUpperCase()); }
  function assign(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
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
  // A repeatable "random" number maker, so each card keeps its own torn edge.
  function dice(seed) {
    var s = ((seed + 1) * 2654435761) >>> 0 || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  // A scrap of paper with text on it.
  function sc(cls, x, y, turn, inner, more) {
    return '<div class="sc ' + cls + '" style="left:' + x + 'px;top:' + y + 'px;transform:rotate(' + turn + 'deg)"' + (more || '') + '><i>' + inner + '</i></div>';
  }
  function pin(x, y) { return '<div class="pin" style="left:' + x + 'px;top:' + y + 'px"></div>'; }

  // The screen is drawn in parts; a part is only touched when its content changed,
  // so hovering and running animations aren't disturbed by an unrelated update.
  var parts = {};
  function put(name, html) {
    var p = parts[name];
    if (!p) {
      p = parts[name] = { el: document.createElement('div'), html: '' };
      p.el.id = 'h-' + name;
      hudEl.appendChild(p.el);
    }
    if (p.html !== html) { p.el.innerHTML = html; p.html = html; }
    return p.el;
  }

  // ------------------------------------------------------------ one card
  // Torn edges: street cards are torn all round, interrogation cards are cut
  // straight, and cards for both are torn on the left half and cut on the right.
  var edgeCache = {};
  function edge(seed, mode) {
    var key = seed + mode;
    if (edgeCache[key]) return edgeCache[key];
    var r = dice(seed), pts = [], i, x, y;
    var torn = function (px) { return mode === 'torn' || (mode === 'half' && px <= 50); };
    for (i = 0; i <= 20; i++) { x = i * 5; pts.push(x + '% ' + (torn(x) ? r() * 1.5 : r() * 0.15).toFixed(2) + '%'); }
    for (i = 1; i < 30; i++) { y = i * 100 / 30; pts.push((100 - (mode === 'torn' ? r() * 2.2 : r() * 0.2)).toFixed(2) + '% ' + y.toFixed(2) + '%'); }
    for (i = 20; i >= 0; i--) { x = i * 5; pts.push(x + '% ' + (100 - (torn(x) ? r() * 1.5 : r() * 0.15)).toFixed(2) + '%'); }
    for (i = 29; i >= 1; i--) { y = i * 100 / 30; pts.push((mode === 'cut' ? r() * 0.2 : r() * 2.2).toFixed(2) + '% ' + y.toFixed(2) + '%'); }
    return (edgeCache[key] = 'polygon(' + pts.join(',') + ')');
  }

  // v comes from engine.cardView(). The card is always built 200 x 300 and
  // shrunk where it is shown smaller (in your hand, on the spike, in the piles).
  function cardHtml(v, seed, inHand) {
    var art = ART.cards[v.id] || {};
    var mode = v.junk ? 'torn' : v.worksIn === 'interrogation' ? 'cut' : v.worksIn === 'both' ? 'half' : 'torn';
    var paper = v.paper === 'casefile' ? 'file' : v.paper === 'photo' ? 'photo' : 'news';
    var state = v.junk ? '' : !v.usable ? ' nouse' : (inHand && !v.playable ? ' cant' : '');
    var name = plain(v.name);
    var r = dice(seed * 7 + 3);
    var h = '<div class="cd cd-' + mode + ' cd-' + paper + (v.junk ? ' cd-wound' : '') + state + '">' +
      '<div class="cd-edge" style="clip-path:' + edge(seed, mode) + '"></div>' +
      '<div class="cd-in" style="clip-path:' + edge(seed + 500, mode) + '">' +
      (paper === 'photo' ? '<div class="cd-rim"></div>' : '') +
      '<img class="cd-paper" src="art/' + ART.papers[v.paper] + '" alt="">' +
      '<div class="cd-body"><div class="cd-head">' +
      (v.junk ? '' : '<span class="cd-cost' + (v.cost < v.baseCost ? ' less' : '') + '">[' + v.cost + ']</span>') +
      '<span class="cd-name' + (name.length <= 8 ? ' n-s' : name.length > 11 ? ' n-l' : '') + '">' + esc(name) + '</span></div>';

    // the photo window
    var pic = '';
    if (art.photo) {
      pic += '<img class="ph' + (art.negative ? ' negative' : '') + '" src="art/' + art.photo + '" alt=""' + (art.at ? ' style="object-position:' + art.at + '"' : '') + '>';
    }
    if (art.cut) {
      var cut = ART.cuts[art.cut], size = art.cutSize || 1;
      var spots = art.twice ? ['-95%, -50%', '-5%, -50%'] : [cut.shift || '-50%, -50%'];
      spots.forEach(function (spot) {
        pic += '<img class="cut" src="art/' + cut.file + '" alt="" style="width:' + Math.round(cut.w * size) + 'px;height:' + Math.round(cut.h * size) +
          'px;transform:translate(' + spot + ') rotate(' + (art.cutTurn || 0) + 'deg)">';
      });
    }
    if (v.tag) pic += '<span class="cd-clue">[' + esc(v.tag.toUpperCase()) + ']</span>';
    h += '<div class="cd-win"' + (paper === 'file' ? ' style="transform:rotate(' + (r() * 3 - 1.5).toFixed(1) + 'deg)"' : '') + '>' +
      (paper === 'file' ? '<div class="cd-print"></div>' : '') + '<div class="cd-pic">' + pic + '</div>' +
      (paper === 'file' ? '<div class="cd-tape"></div>' : '') + '</div>';

    if (!v.junk) h += '<div class="cd-type"><span>' + esc(v.type) + '</span></div>';
    if (v.keywords.length) {
      h += '<div class="cd-keys">' + v.keywords.map(function (k) { return '<span>[' + esc(k.toUpperCase()) + ']</span>'; }).join('') + '</div>';
    }
    h += '<div class="cd-text' + (v.text.length > 78 ? ' long' : '') + '">' + esc(v.text) + '</div></div>';
    if (paper === 'file') h += '<div class="cd-form"><span>FILE NO ____</span><span>DATE ______</span></div>';
    if (v.dirty) h += '<img class="cd-stain" src="art/' + ART.dirtyStain + '" alt="">';
    if (v.junk) {
      h += '<div class="cd-rip"></div>';
      [[118, 52, 22, 13, 24], [26, 176, 15, 10, -31], [140, 188, 12, 8, 12], [86, 30, 9, 6, -8], [150, 244, 17, 9, 40]].forEach(function (p) {
        h += '<div class="cd-scr" style="left:' + p[0] + 'px;top:' + p[1] + 'px;width:' + p[2] + 'px;height:' + p[3] + 'px;transform:rotate(' + p[4] + 'deg)"></div>';
      });
    }
    h += '</div>' + (v.locked ? '<div class="cd-lock">[GRABBED]</div>' : '') + '</div>';
    return h;
  }
  // A card that isn't in your hand (reward offers, pile lists).
  function looseCardHtml(run, id, seed) {
    return cardHtml(E.cardView(run, { uid: 0, id: id }), seed, false);
  }

  // ------------------------------------------------------------ the set: backdrop, puppets, clock, his name
  function fightKey(run) { return run.fight.enemyId + '#' + ui.runNo + '#' + run.step; }
  function buildSet(key, enemyId) {
    if (ui.setKey === key) return;
    ui.setKey = key;
    fxEl.innerHTML = '';
    ui.flying = {};
    if (!enemyId) { setEl.innerHTML = ''; return; }   // the title screen is a scene of its own (see titleHtml)
    var art = ART.enemies[enemyId];
    var s = SET[art.set];
    var h = s.back + '<div class="rig-kessler" id="rig-k">' + SET.kessler + '</div>';
    {
      var def = DATA.enemies[enemyId];
      h += '<div class="opp ' + s.rig + '" id="rig-o">' + s.opp + '</div>' + s.front + s.glow +
        '<div class="onlyfight">' +
        '<div id="clock"><img class="face" src="art/kit/clock-face.webp" alt="">' +
        '<div id="ck-calm"><div id="ck-wedge"></div><div id="ck-calmn"></div></div>' +
        '<img id="ck-h" src="art/kit/clock-hour.png" alt=""><img id="ck-m" src="art/kit/clock-minute.png" alt=""><div class="pin"></div></div>' +
        sc('dark e2', art.time[0], art.time[1], 2, '', ' id="ck-time" title="The night clock. Your health is time."') +
        sc('dark e3', 716, 66, -6, '', ' id="ck-inc" title="Minutes his shown move will cost you, after Calm."') +
        sc('dark', art.lost[0], art.lost[1], -1.5, '', ' id="ck-lost" title="Minutes lost in this fight. At ' + DATA.rules.knockoutMinutes + ' you are knocked out. The minutes at the end of each turn do not count."') +
        '<div class="sc" id="np-name" style="left:' + art.name[0] + 'px;top:' + art.name[1] + 'px;transform:rotate(-2deg)"><i style="min-width:' + art.name[2] + 'px">' + label(def.name) + '</i></div>' +
        '<div id="np-strip" style="left:' + art.strip[0] + 'px;top:' + art.strip[1] + 'px"><div class="ghost"></div><div class="left"></div><div class="what"></div><div class="num"></div></div>' +
        '</div>';
    }
    setEl.innerHTML = h;
  }

  // The grey wedge on the clock face: the minutes Calm will cover (from the mockup).
  function wedge(m0, mins) {
    if (mins <= 0) return 'polygon(50% 50%, 50% 50%, 50% 50%)';
    var pts = ['50% 50%'], a0 = m0 * 6, a1 = (m0 + Math.min(mins, 59)) * 6, n = Math.max(2, Math.ceil((a1 - a0) / 5));
    for (var i = 0; i <= n; i++) {
      var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, r = 41 + ((i * 37) % 5 - 2) * 0.8;
      pts.push((50 + r * Math.sin(a)).toFixed(1) + '% ' + (50 - r * Math.cos(a)).toFixed(1) + '%');
    }
    return 'polygon(' + pts.join(', ') + ')';
  }
  function stampTime(clock) {
    var h24 = Math.floor(clock / 60) % 24, m = clock % 60, h = h24 % 12;
    return '[' + (h === 0 ? 12 : h) + ':' + (m < 10 ? '0' : '') + m + (h24 < 12 ? ' A.M.]' : ' P.M.]');
  }
  function nextHitOf(V) { return V.move && !V.move.cancelled ? Math.max(0, V.move.minutes - V.calm) : 0; }

  function updateSet(run, V) {
    var $ = function (id) { return document.getElementById(id); };
    if (!$('clock')) return;
    var art = ART.enemies[run.fight.enemyId], en = run.fight.enemy, ko = DATA.rules.knockoutMinutes;
    var m = V.clock % 60, hit = nextHitOf(V);
    $('ck-h').style.transform = 'rotate(' + (V.clock * 0.5) + 'deg)';
    $('ck-m').style.transform = 'rotate(' + (V.clock * 6) + 'deg)';
    $('ck-calm').style.opacity = V.calm > 0 ? 0.9 : 0;
    $('ck-wedge').style.clipPath = wedge(m, V.calm);
    var mid = (m + Math.max(Math.min(V.calm, 59), 1) / 2) * 6 * Math.PI / 180;
    $('ck-calmn').style.left = (58 + 30 * Math.sin(mid)).toFixed(1) + 'px';
    $('ck-calmn').style.top = (58 - 30 * Math.cos(mid)).toFixed(1) + 'px';
    $('ck-calmn').textContent = '[' + V.calm + ']';
    $('ck-time').firstChild.textContent = stampTime(V.clock);
    $('ck-inc').firstChild.textContent = hit ? '[-' + hit + ']' : '[0]';
    $('ck-inc').className = 'sc dark e3' + (hit ? '' : ' none');
    $('ck-lost').firstChild.innerHTML = 'LOST <b>[' + V.minutesLost + ']</b> OF ' + ko;
    $('ck-lost').className = 'sc dark' + (V.minutesLost + hit >= ko || V.minutesLost >= ko * 0.75 ? ' danger' : '');
    // the strip tears shorter; the number sits at the tear
    var strip = $('np-strip'), w = Math.round(170 * Math.max(0, V.hp) / en.max), room = art.stat.length * 9 + 52;
    var out = w < room;
    strip.querySelector('.left').style.width = w + 'px';
    strip.querySelector('.what').textContent = out ? '' : art.stat;
    var num = strip.querySelector('.num');
    num.className = 'num' + (out ? ' out' : '');
    num.textContent = out ? '[' + V.hp + '] ' + art.stat : '[' + V.hp + ']';
    num.style.left = (out ? w + 8 : w - 8) + 'px';
  }

  // ------------------------------------------------------------ what the screen shows right now
  // During an animation ui.lag holds the older numbers; otherwise read the run.
  function snapshot(run) {
    var f = run.fight, en = f.enemy;
    return {
      hp: en.hp, told: en.told.map(function (l) { return { name: l.name, tag: l.tag, block: l.block, left: l.left }; }),
      caught: en.caught, countdown: en.countdown, clock: run.clock, minutesLost: f.minutesLost, calm: f.calm,
      move: E.moveView(run, 0), turn: f.turn, hold: false,
    };
  }
  function look(run) { return ui.lag || snapshot(run); }

  // ------------------------------------------------------------ the fight, part by part
  function topHtml(run) {
    var lighter = E.lighterLeft(run) > 0;
    var def = DATA.enemies[run.fight.enemyId];
    var last = run.log.filter(function (l) { return l.kind !== 'roll' && l.kind !== 'seed'; }).slice(-3);
    var tag = lighter ? (ui.burning ? 'PICK A CARD' : 'BURN IT') : 'SPENT';
    return '<div class="thread" style="left:57px;top:-4px;width:1.5px;height:32px"></div>' +
      '<button class="lighter' + (lighter ? '' : ' spent') + (ui.burning ? ' armed' : '') + '" data-act="lighter" aria-label="The lighter" ' +
      'title="The lighter: once per fight, burn a card from your hand (gone until the fight ends)."><img src="art/kit/lighter.webp" alt=""></button>' +
      '<div class="thread" style="left:64px;top:84px;width:30px;height:1.5px;transform:rotate(40deg);transform-origin:0 0"></div>' +
      sc('lt-tag' + (ui.burning ? ' wide' : ''), 70, 106, 8, tag) +
      '<button class="f-nb" data-act="open" data-what="log" aria-label="Notebook: the turn log" title="Your notebook. Click to read the whole night, every odds roll included.">' +
      '<img src="art/kit/notebook.webp" alt=""><span class="nb-s">' +
      last.map(function (l) { return '<span class="l-' + l.kind + '">' + esc(l.text) + '</span>'; }).join('') + '</span><span class="pin"></span></button>' +
      '<div class="btnwrap" style="position:absolute;left:412px;top:10px;rotate:1.5deg"><button class="pbtn tiny" data-act="open" data-what="panel">TEST PANEL</button></div>' +
      (settings.showGuilt ? sc('note lie', 414, 44, -2, 'GUILT [' + run.guilt + ']', ' title="Hidden from players. Shown because the test panel says so."') : '') +
      sc('f-28', 1280 - 24 - Math.max(248, plain(def.place).length * 17 + 30), 14, 1.5, '<span style="font-size:22px;line-height:26px">' + label(def.place) + '</span>');
  }

  function oppHtml(run, V) {
    var f = run.fight, def = DATA.enemies[f.enemyId], art = ART.enemies[f.enemyId];
    var h = '', m = V.move;
    // his next move: a typed slip pinned above him
    if (m && !f.over) {
      var raw = def.moves[m.id], l1, l2 = '';
      var does = function (name) { return raw.effects.filter(function (e) { return e.do === name; })[0]; };
      l1 = '<span>' + label(m.name) + '</span>';
      if (m.lie) l1 += '<b class="clue">[' + esc(m.lie.toUpperCase()) + ']</b>';
      else if (m.minutes) l1 += '<b>[' + m.minutes + ']</b>';
      if (m.cancelled) l2 = 'CAUGHT  HE STAYS QUIET';
      else if (m.lie) l2 = 'BLOCKS <b>[' + m.block + ']</b> ONCE TOLD';
      else if (m.wound) l2 = 'AND A WOUND';
      else if (does('grab')) l2 = 'LOCKS ONE OF YOUR CARDS';
      else if (does('lawyer')) l2 = 'WALKS OUT IN <b>[' + does('lawyer').turns + ']</b> TURNS';
      else if (m.stall) l2 = 'A STALL  MINUTES LOST';
      else if (m.minutes) l2 = 'MINUTES LOST';
      h += '<div class="sc slip' + (m.lie ? ' lie' : '') + (m.cancelled ? ' caught' : '') + '" style="left:' + art.slip[0] + 'px;top:' + art.slip[1] + 'px;transform:rotate(-2deg)" title="' + esc(m.name + ': ' + m.text) + '">' +
        '<i><div class="l1' + (plain(m.name).length > 12 ? ' long' : '') + '">' + l1 + '</div><div class="l2">' + l2 + '</div></i></div>' + pin(art.slip[0] + 84, art.slip[1] - 2);
    }
    // told lies: red cracked-paper bubbles. The first one soaks up damage first.
    var spots = [[0, 0, -3], [-22, 96, 2], [-214, 30, 3], [-226, 124, -2]];
    V.told.slice(0, spots.length).forEach(function (l, i) {
      var x = art.bubble[0] + spots[i][0], y = art.bubble[1] + spots[i][1];
      h += '<div class="bubble' + (i > 1 ? ' flip' : '') + '" style="left:' + x + 'px;top:' + y + 'px;rotate:' + spots[i][2] + 'deg" title="A told lie. It blocks damage until it is used up or torn down. The oldest blocks first.">' +
        '<div class="bg"></div><svg width="220" height="112" viewBox="0 0 220 112"><polyline points="150,4 142,22 151,30 139,48" fill="none" stroke="#2a0b0a" stroke-width="1.6"/><polyline points="12,60 26,64 30,78" fill="none" stroke="#2a0b0a" stroke-width="1.3"/></svg>' +
        '<div class="say">' + esc(l.name) + '.' + (i === 0 && V.told.length > 1 ? ' This one blocks first.' : '') + '</div>' +
        (l.tag ? '<span class="tg">[' + esc(l.tag.toUpperCase()) + ']</span>' : '') +
        '<div class="bl">BLOCKS <b>[' + l.left + ']</b></div></div>';
    });
    // notes under his strip: the lawyer, lies caught, what Press pass showed
    var notes = [];
    if (V.told.length > spots.length) notes.push(['bt', 'AND <b>[' + (V.told.length - spots.length) + ']</b> MORE LIES']);
    if (V.countdown !== null) notes.push(['bt lie', 'LAWYER IN <b>[' + V.countdown + ']</b> ' + (V.countdown === 1 ? 'TURN' : 'TURNS')]);
    if (def.crackAt) notes.push(['bt', 'LIES CAUGHT <b>[' + V.caught + ']</b> OF ' + def.crackAt]);
    if (!V.hold && !f.over) {
      for (var a = 1; a <= f.enemy.revealed; a++) {
        var pv = E.moveView(run, a);
        if (pv) notes.push(['bt' + (pv.lie ? ' lie' : ''), (a === 1 ? 'THEN ' : 'AFTER THAT ') + label(pv.name)]);
      }
    }
    notes.forEach(function (n, i) {
      h += sc('note ' + n[0] + (i % 2 ? ' e2' : ' e3'), art.notes[0] + (i % 2) * 6, art.notes[1] + i * 30, i % 2 ? -2 : 3, n[1]);
    });
    return h;
  }

  function meHtml(run) {
    var f = run.fight, notes = [];
    notes.push(['bt', 'TURN <b>[' + f.turn + ']</b>', '']);
    if (f.edge) notes.push(['bt', 'EDGE <b>[+' + f.edge + ']</b>', 'Every hit deals this much more.']);
    if (f.strikes) notes.push(['bt', 'STRIKES <b>[' + f.strikes + ']</b>', 'Strikes played this turn.']);
    f.habits.forEach(function (c) { notes.push(['bt', 'HABIT ' + label(DATA.cards[c.id].name), E.cardText(DATA, c.id)]); });
    f.echoNext.forEach(function (g) { notes.push(['bt neg', 'ECHO ' + label(DATA.cards[g.id].name), 'Replays for free at the start of your next turn.']); });
    f.pendingEchoOther.forEach(function (id) { notes.push(['bt neg', 'ECHO YOUR LAST CARD', DATA.cards[id].name + ': at the end of the turn, the last other card you played is set to echo.']); });
    var h = notes.map(function (n, i) {
      return sc('note ' + n[0] + (i % 2 ? ' e2' : ''), 16 + (i % 2) * 5, 172 + i * 29, i % 2 ? 2 : -2, n[1], n[2] ? ' title="' + esc(n[2]) + '"' : '');
    }).join('');
    if (ui.burning) h += sc('e3', 498, 376, -1.5, '<span class="f-bt" style="font-size:15px">PICK THE CARD TO BURN</span>');
    return h;
  }

  function pilesHtml(run) {
    var f = run.fight;
    var landed = f.discard.filter(function (c) { return !ui.flying[c.uid]; });
    var h = '<button class="pile envelope" data-act="open" data-what="draw" aria-label="Draw pile" title="Your draw pile."><img src="art/kit/envelope.webp" alt=""><span class="n">[' + f.draw.length + ']</span></button>' +
      '<img class="matches' + (f.nerve ? '' : ' out') + '" src="art/kit/matches.webp" alt="">' +
      sc('nerve e3', 230, 656, -8, '[' + f.nerve + ']', ' title="Nerve: what you spend to play cards. ' + run.nervePerTurn + ' each turn."');
    if (f.burned.length) {
      h += '<button class="pile sc note bt neg" data-act="open" data-what="burned" style="left:150px;top:692px;transform:rotate(-3deg)"><i>BURNED <b>[' + f.burned.length + ']</b></i></button>';
    }
    h += '<button class="pile spike" data-act="open" data-what="discard" aria-label="Discard pile" title="The spike: your discard pile.">';
    landed.slice(-2).forEach(function (c, i) {
      var turn = ((c.uid * 37) % 27) - 13;
      h += '<div class="mini" style="left:' + (6 + i * 10) + 'px;top:' + (58 + i * 18) + 'px;transform:rotate(' + turn + 'deg) scale(.42)">' + cardHtml(E.cardView(run, c), c.uid, false) + '</div>';
    });
    h += '<img class="nail" src="art/kit/spike.webp" alt=""><div class="base"></div><span class="n">[' + landed.length + ']</span></button>';
    h += '<button class="f-end" data-act="end" aria-label="End turn"><span><span>END TURN</span></span></button>';
    return h;
  }

  function handHtml(run, V) {
    var f = run.fight;
    if (V.hold) return '';
    var n = f.hand.length, step = n > 1 ? Math.min(118, 560 / (n - 1)) : 0, lean = n > 1 ? Math.min(4.5, 26 / (n - 1)) : 0;
    return f.hand.map(function (c, i) {
      var v = E.cardView(run, c), off = i - (n - 1) / 2, turn = off * lean;
      var left = Math.round(532 + off * step), y = Math.round(turn * turn * 0.26);
      return '<button class="f-slot" data-act="card" data-uid="' + c.uid + '" aria-label="' + esc(v.name) + '"' + (v.why ? ' title="' + esc(v.why) + '"' : '') +
        ' style="left:' + left + 'px;top:412px;--r:' + turn.toFixed(1) + 'deg;--y:' + y + 'px;z-index:' + (i + 1) + '"><div>' + cardHtml(v, c.uid, true) + '</div><span class="f-char"></span></button>';
    }).join('');
  }

  function renderFight(run) {
    var V = look(run);
    updateSet(run, V);
    put('top', topHtml(run));
    put('opp', oppHtml(run, V));
    put('me', meHtml(run));
    put('piles', pilesHtml(run));
    var hand = put('hand', handHtml(run, V));
    hand.className = ui.burning ? 'burning' : '';
    put('screen', '');
  }
  // The hand slides in from the envelope.
  function dealIn() {
    var slots = parts.hand ? parts.hand.el.querySelectorAll('.f-slot') : [];
    for (var i = 0; i < slots.length; i++) {
      slots[i].style.setProperty('--d', (i * 45) + 'ms');
      slots[i].classList.add('deal');
    }
  }

  // ------------------------------------------------------------ test panel
  function optionButtons(act, options, current, names) {
    return options.map(function (n, i) {
      return '<span class="btnwrap"><button class="pbtn tiny ' + (n === current ? 'on' : 'off') + '" data-act="' + act + '" data-n="' + n + '">' + (names ? names[i] : n) + '</button></span>';
    }).join('');
  }
  function panelHtml(midRun) {
    return '<h3>TEST PANEL</h3>' +
      '<div class="row"><span class="what">Nerve each turn</span>' + optionButtons('set-nerve', DATA.rules.nerveOptions, settings.nerve) + '</div>' +
      '<div class="row"><span class="what">Cards drawn each turn</span>' + optionButtons('set-draw', DATA.rules.drawOptions, settings.draw) + '</div>' +
      '<div class="row"><span class="what">Show Guilt</span>' + optionButtons('set-guilt', [0, 1], settings.showGuilt ? 1 : 0, ['OFF', 'ON']) + '</div>' +
      '<div class="row"><span class="what">Animations</span>' + optionButtons('set-motion', [0, 1], settings.motion ? 1 : 0, ['OFF', 'ON']) + '</div>' +
      '<div class="fine">' + (midRun
        ? 'Nerve and cards drawn are set between runs: a change here starts with your next run. The other two switch right away.'
        : 'These are for testing. The game is tuned for 3 Nerve and 5 cards.') + '</div>';
  }

  // ------------------------------------------------------------ title, reward, knockout notice, summary
  // The title screen is the darkroom from the Design canvas (the markup is in set.js).
  // Its only words are the title and the menu. NEW NIGHT starts a run; SETTINGS opens
  // the seed box and the test panel; the other strips are for later prototypes.
  function titleHtml() {
    return '<div class="screen ttl' + (settings.motion ? '' : ' still') + '" id="ttl">' + SET.title + '</div>';
  }
  // The layers drift a little with the mouse, as in the mockup.
  function titleDrift(ev) {
    var el = document.getElementById('ttl');
    if (!el) return;
    var r = stage.getBoundingClientRect(), on = ev && settings.motion && r.width && r.height;
    var x = on ? Math.max(-1, Math.min(1, (ev.clientX - r.left) / r.width * 2 - 1)) : 0;
    var y = on ? Math.max(-1, Math.min(1, (ev.clientY - r.top) / r.height * 2 - 1)) : 0;
    el.style.setProperty('--mx', x.toFixed(3));
    el.style.setProperty('--my', y.toFixed(3));
  }

  function rewardHtml(run) {
    return '<div class="screen">' + sc('headline', 500, 56, -2, 'PICK ONE') +
      '<div class="sheet" style="left:392px;top:126px;width:496px;padding:8px 16px 4px;rotate:.5deg"><p>You won the fight. One of these joins your deck for the rest of the night. There is no skipping.</p></div>' +
      run.reward.choices.map(function (id, i) {
        return '<button class="offer" data-act="reward" data-n="' + i + '" aria-label="' + esc(DATA.cards[id].name) + '" style="left:' + (290 + i * 250) + 'px;rotate:' + [-2, 0.6, 2][i % 3] + 'deg">' +
          looseCardHtml(run, id, 40 + i) + '</button>';
      }).join('') +
      '<div class="rowbtns" style="left:444px;top:560px"><span class="btnwrap"><button class="pbtn" data-act="open" data-what="deck">YOUR DECK</button></span>' +
      '<span class="btnwrap"><button class="pbtn" data-act="open" data-what="log">NOTEBOOK  THE REWARD ROLLS</button></span></div></div>';
  }

  function betweenHtml(run) {
    var b = run.between;
    return '<div class="screen">' + sc('headline redink', 440, 150, -3, '[KNOCKED OUT]') +
      '<div class="sheet" style="left:410px;top:250px;width:460px;rotate:.6deg">' +
      '<p>' + esc(b.enemy) + ' put you on the ground: <b class="red">' + b.minutesLost + ' minutes</b> lost in one fight.</p>' +
      '<p>No reward. You come to ' + b.jump + ' minutes later, at <b>' + esc(E.clockText(b.to)) + '</b>. The night goes on.</p>' +
      '<div style="margin-top:12px;display:flex;gap:14px"><span class="btnwrap"><button class="pbtn big" data-act="continue">GET UP</button></span>' +
      '<span class="btnwrap" style="align-self:center"><button class="pbtn" data-act="open" data-what="log">NOTEBOOK</button></span></div></div></div>';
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
      return '<tr><td>' + esc(r.name) + '</td><td' + (bad ? ' class="red"' : '') + '>' + esc(RESULT_TEXT[r.kind][r.result] || r.result) + '</td>' +
        '<td>' + r.minutesLost + ' min</td><td>' + r.turns + '</td><td>' + esc(E.clockText(r.clock)) + '</td></tr>';
    }).join('');
    var facts = [
      ['Clock at the end', esc(E.clockText(run.clock))],
      ['Card picked', esc(run.picked ? DATA.cards[run.picked].name : 'None (no reward)')],
      ['Lies caught', lies],
      ['Wounds taken', run.woundsTaken],
      ['Seed', run.seed],
      ['Nerve / cards drawn', run.nervePerTurn + ' / ' + run.cardsDrawn],
    ];
    if (settings.showGuilt) facts.push(['Guilt (test panel)', '<span class="red">' + run.guilt + '</span>']);
    return '<div class="screen">' + sc('headline' + (won ? '' : ' redink'), 300, 60, -2, won ? 'CASE CLOSED' : '[HE WALKS]') +
      '<div class="sheet" style="left:292px;top:148px;width:640px;rotate:-.4deg"><table class="tally"><tr><th>FIGHT</th><th>RESULT</th><th>MINUTES LOST</th><th>TURNS</th><th>CLOCK AFTER</th></tr>' + rows + '</table>' +
      '<div class="facts">' + facts.map(function (f) { return '<div><span>' + f[0] + '</span><span>' + f[1] + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="rowbtns" style="left:292px;top:470px"><span class="btnwrap"><button class="pbtn big" data-act="again">PLAY AGAIN</button></span>' +
      '<span class="btnwrap"><button class="pbtn" data-act="replay">REPLAY THIS SEED</button></span>' +
      '<span class="btnwrap"><button class="pbtn" data-act="open" data-what="log">NOTEBOOK</button></span>' +
      '<span class="btnwrap"><button class="pbtn" data-act="title">TITLE</button></span></div>' +
      '<div class="sheet" style="left:962px;top:160px;width:290px;rotate:1deg">' + panelHtml(false) + '</div></div>';
  }

  // ------------------------------------------------------------ pop-ups
  function closeButton(word) { return '<span class="btnwrap"><button class="pbtn" data-act="close">' + (word || 'CLOSE') + '</button></span>'; }
  function pileHtml(run, title, cards, note) {
    var counts = {};
    cards.forEach(function (c) { counts[c.id] = (counts[c.id] || 0) + 1; });
    var ids = Object.keys(counts).sort(function (a, b) { return DATA.cards[a].name < DATA.cards[b].name ? -1 : 1; });
    return '<div class="pop"><h3>' + label(title) + ' <span class="f-ts">[' + cards.length + ']</span></h3>' +
      '<div class="body"><div class="pilegrid">' + (ids.length ? ids.map(function (id, i) {
        return '<div class="minislot">' + (counts[id] > 1 ? '<span class="count">x' + counts[id] + '</span>' : '') + looseCardHtml(run, id, 60 + i) + '</div>';
      }).join('') : 'Empty.') + '</div></div>' +
      '<div class="foot"><span>' + (note || '') + '</span>' + closeButton() + '</div></div>';
  }

  function overlayHtml(run) {
    var o = ui.overlay;
    if (!o) return '';
    var inner = '';
    if (o === 'panel' && !run) {
      inner = '<div class="pop" style="width:440px"><h3>SETTINGS</h3>' +
        '<div class="row"><span class="what">Seed (empty = a random night)</span>' +
        '<input class="seedbox" id="seedbox" type="text" inputmode="numeric" maxlength="10" value="' + esc(ui.seedText) + '" placeholder="random"></div>' +
        '<div class="fine" style="margin:2px 0 14px">The same seed deals the same night. It is used when you press NEW NIGHT.</div>' +
        panelHtml(false) + '<div class="foot"><span></span>' + closeButton() + '</div></div>';
    } else if (o === 'panel') {
      inner = '<div class="pop" style="width:420px">' + panelHtml(true).replace('<div class="fine">', '<div class="fine" style="font-size:11.5px;margin-top:8px">') + '<div class="foot"><span></span>' + closeButton() + '</div></div>';
    } else if (o === 'log') {
      inner = '<div class="pop nbk"><h3>NOTEBOOK  THE WHOLE NIGHT SO FAR</h3><div class="body logbook" id="logbook">' +
        run.log.map(function (l) { return '<div class="l-' + l.kind + '"><span>' + esc(l.text) + '</span></div>'; }).join('') + '</div>' +
        '<div class="foot"><span>Every odds roll is written down here.</span>' + closeButton() + '</div></div>';
    } else if (o === 'choice') {
      var c = ui.choice.info;
      inner = '<div class="pop"><h3>' + label(ui.choice.name) + '  WHICH LIE</h3>' +
        '<div class="choice">' +
        '<span class="btnwrap"><button class="pbtn" data-act="choose" data-pick="cancel"><b>CANCEL THE SHOWN LIE</b>He never tells it. +' + c.cancelBonus + ' damage.</button></span>' +
        '<span class="btnwrap"><button class="pbtn" data-act="choose" data-pick="tear"><b>TEAR DOWN A TOLD LIE</b>His oldest told ' + esc(c.tag) + ' lie stops blocking. +' + c.tearBonus + ' damage.</button></span>' +
        '</div><div class="foot"><span></span>' + closeButton('NEVER MIND') + '</div></div>';
    } else if (o === 'deck') {
      inner = pileHtml(run, 'Your deck', run.deck, '');
    } else if (run.fight) {
      var f = run.fight;
      if (o === 'draw') inner = pileHtml(run, 'Draw pile', f.draw, 'Shown in A to Z order, not the order you will draw them.');
      if (o === 'discard') inner = pileHtml(run, 'Discard pile', f.discard, '');
      if (o === 'burned') inner = pileHtml(run, 'Burned', f.burned, 'Gone until the fight ends.');
    }
    return inner ? '<div class="shade" data-act="veil">' + inner + '</div>' : '';
  }

  // ------------------------------------------------------------ draw the screen
  var veilHtml = '';
  function render() {
    var run = ui.run;
    var screen = !run ? 'title' : ui.lag ? 'fight' : run.screen;
    stage.className = (ui.line && ui.line.block ? 'wait' : '') + (screen === 'title' ? ' at-title' : '');
    if (screen === 'fight') {
      buildSet(fightKey(run), run.fight.enemyId);
      setEl.className = '';
      renderFight(run);
      if (ui.dealNext) { ui.dealNext = false; if (settings.motion) dealIn(); }
    } else {
      if (screen === 'title') buildSet('title', null);
      setEl.className = 'dim';
      ['top', 'opp', 'me', 'piles', 'hand'].forEach(function (name) { put(name, ''); });
      if (fxEl.firstChild) { fxEl.innerHTML = ''; ui.flying = {}; }   // no stamps left hanging over a notice
      put('screen', screen === 'title' ? titleHtml() : screen === 'reward' ? rewardHtml(run) : screen === 'between' ? betweenHtml(run) : summaryHtml(run));
      hideToast();   // the notice only belongs to a fight
    }
    var over = run || ui.overlay === 'panel' ? overlayHtml(run) : '';
    if (over !== veilHtml) {
      veilEl.innerHTML = veilHtml = over;
      var book = document.getElementById('logbook');
      if (book) book.scrollTop = book.scrollHeight;
    }
  }

  // ------------------------------------------------------------ animation: puppets, stamps, cards in flight
  var kTimer = null, oTimer = null;
  function restart(el, cls, ms, timer) {
    clearTimeout(timer);
    var base = el.className.split(' ')[0];
    el.className = base;
    void el.offsetWidth;                 // lets the same move play twice in a row
    el.className = base + ' ' + cls;
    return setTimeout(function () { el.className = base; }, ms);
  }
  function kplay(move, ms, negative) {   // Kessler; negative = an echo, shown as a photo negative
    var pz = setEl.querySelector('#rig-k .pz');
    var cls = (move || '') + (negative ? ' neg' : '');
    if (pz && cls.trim()) kTimer = restart(pz, cls.trim(), ms, kTimer);
  }
  function oplay(mv) {                   // the opponent
    var pz = setEl.querySelector('#rig-o .o-pz');
    if (pz && mv && mv.move) oTimer = restart(pz, mv.move, mv.ms, oTimer);
  }
  function fxAdd(html, cls, style, ms) {
    var el = document.createElement('div');
    el.className = cls;
    el.style.cssText = style;
    el.innerHTML = html;
    fxEl.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, ms);
    return el;
  }
  // A stamp on a torn scrap, with paper scraps bursting out. kind: '' (red number), 'word', 'word grey', 'word clue'
  function stamp(x, y, text, kind) {
    var h = '';
    for (var i = 0; i < 8; i++) {
      var a = rnd(0, 6.283), d = rnd(60, 105);
      h += '<span style="--w:' + Math.round(rnd(8, 14)) + 'px;--h:' + Math.round(rnd(5, 10)) + 'px;--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d) +
        'px;--rr:' + Math.round(rnd(-220, 220)) + 'deg;--d:' + Math.round(rnd(0, 70)) + 'ms"></span>';
    }
    fxAdd(h + '<b>' + text + '</b>', 'f-dmg ' + (kind || ''), 'left:' + x + 'px;top:' + y + 'px', 1650);
  }
  function kstamp(text, kind, row) { stamp(302, 236 + (row || 0) * 44, text, kind); }
  function ash() {
    var h = '', greys = ['#6f6f6f', '#808080', '#5d5d5d', '#3e3e3e'];
    for (var i = 0; i < 14; i++) {
      h += '<span style="--x:' + Math.round(rnd(0, 150)) + 'px;--t:' + Math.round(rnd(0, 90)) + 'px;--w:' + Math.round(rnd(5, 13)) + 'px;--h:' + Math.round(rnd(4, 9)) +
        'px;--dx:' + Math.round(rnd(-50, 34)) + 'px;--dy:' + Math.round(rnd(125, 250)) + 'px;--rr:' + Math.round(rnd(-215, 290)) + 'deg;--d:' + Math.round(rnd(0, 245)) + 'ms;background:' + greys[i % 4] + '"></span>';
    }
    fxAdd(h, 'f-ash', '', 1900);
  }
  // Remember where a card sits in the hand, so a copy of it can fly from there.
  function grabSlot(uid) {
    var el = parts.hand ? parts.hand.el.querySelector('.f-slot[data-uid="' + uid + '"]') : null;
    if (!el) return null;
    return { uid: uid, html: el.innerHTML, left: parseFloat(el.style.left), r: el.style.getPropertyValue('--r'), y: el.style.getPropertyValue('--y') };
  }
  // to: 'discard' (onto the spike), 'habit' (to Kessler's side), 'burn' (to ash)
  function flyCard(slot, to) {
    if (!slot || !settings.motion) return;
    var style = 'left:' + slot.left + 'px;top:412px;--r:' + slot.r + ';--y:' + slot.y + ';--mx:' + (540 - slot.left) + 'px;--my:-232px;';
    if (to === 'burn') {
      fxAdd(slot.html, 'f-slot burn', style, 1950);
      setTimeout(ash, 1150);
      return;
    }
    if (to === 'habit') style += '--sx:' + (-20 - slot.left) + 'px;--sy:-390px;--sr:-8deg';
    else style += '--sx:' + (1068 - slot.left) + 'px;--sy:-61px;--sr:' + Math.round(rnd(-18, 18)) + 'deg';
    fxAdd(slot.html, 'f-slot pl' + (to === 'habit' ? ' gone' : ''), style, 1300);
    if (to === 'discard') {
      var key = ui.setKey;
      ui.flying[slot.uid] = true;
      setTimeout(function () {
        delete ui.flying[slot.uid];
        if (ui.setKey === key && ui.run && ui.run.screen === 'fight' && !ui.lag) render();
      }, 1200);
    }
  }
  // The end of a fight: somebody goes down, or walks.
  function down(run, result, kind) {
    var art = ART.enemies[run.fight.enemyId];
    var k = document.getElementById('rig-k'), o = document.getElementById('rig-o');
    if (!k || !o) return;
    if (result === 'knockout') { k.classList.add('down'); kstamp('KNOCKED OUT', 'word'); }
    else if (result === 'lawyer') { o.classList.add('down-walk'); stamp(art.stamp[0], art.stamp[1], 'HE WALKS', 'word'); }
    else if (kind === 'street') o.classList.add('down-fall');
    else { oplay(art.caught); o.classList.add('down-slump'); stamp(art.stamp[0], art.stamp[1] - 50, result === 'cracked' ? 'HE CRACKS' : 'HE TALKS', 'word clue'); }
  }

  // Stop the running timeline. Steps that must happen (someone going down) still do.
  function finishLine() {
    var line = ui.line;
    if (!line) return false;
    ui.line = null;
    line.timers.forEach(clearTimeout);
    line.steps.forEach(function (s) { if (s.must && !s.done) { s.done = true; s.fn(); } });
    ui.lag = null;
    return true;
  }

  // Lay the cues from one click out on a timeline.
  //   before  the numbers on screen before the click (see snapshot())
  //   kind    'play' (a card) or 'end' (END TURN)
  function animate(run, cues, before, kind) {
    var art = ART.enemies[run.fight.enemyId];
    var st = before, steps = [];
    var start = kind === 'play' ? 260 : 0;   // a played card lifts first
    var last = start, actAt = start, landAt = start, hits = 0, kMove = null, impact = 0, moveEnd = 0, gap = 0, endAt = -1;
    var at = function (t, fn, must) { steps.push({ t: Math.max(0, Math.round(t)), fn: fn, must: !!must, done: false }); last = Math.max(last, t); };
    var show = function (t, change) { st = assign(st, change); var s = st; at(t, function () { ui.lag = s; render(); }); };

    if (kind === 'end') show(0, { hold: true });
    cues.forEach(function (c) {
      var t;
      if (c.t === 'echo') gap = 450;
      else if (c.t === 'act') {
        var d = DATA.cards[c.id];
        kMove = ART.kessler[d.type] || ART.kessler.Echo;
        var ghost = c.source !== 'hand';
        actAt = ghost ? last + (gap || 250) : start;
        gap = 0; hits = 0;
        landAt = actAt + kMove.land;
        (function (k, neg) { at(actAt, function () { kplay(k.move, k.ms, neg); }); })(kMove, ghost || d.type === 'Echo');
      }
      else if (c.t === 'hit') {
        t = landAt + hits * 230;
        (function (n) {
          at(t, function () {
            if (c.amount > 0) { oplay(art.hurt); stamp(art.stamp[0] + n * 26, art.stamp[1] + n * 32, '[' + c.amount + ']'); }
            else stamp(art.stamp[0] + n * 26, art.stamp[1] + n * 32, 'BLOCKED', 'word grey');
          });
        })(hits++);
        show(t, { hp: c.hp, told: c.told });
      }
      else if (c.t === 'caught') {
        t = Math.max(actAt, landAt - 180);
        at(t, function () { oplay(art.caught); stamp(art.stamp[0] - 30, art.stamp[1] - 66, 'CAUGHT', 'word clue'); });
        show(t, { told: c.told, caught: c.caught, move: c.how === 'cancel' && st.move ? assign(st.move, { cancelled: true }) : st.move });
      }
      else if (c.t === 'calm') show(actAt + (kMove && kMove.move === 'keep' ? 700 : 150), { calm: c.calm });
      else if (c.t === 'minutes') {
        if (c.from === 'own') {
          t = actAt + 150;
          at(t, function () { kstamp('[-' + c.lost + ']'); });
        } else {
          t = impact;
          at(t, function () {
            if (c.lost > 0) { kplay(ART.kessler.hurt.move, ART.kessler.hurt.ms); kstamp('[-' + c.lost + ']'); }
            else kstamp('CALM HOLDS', 'word grey');
          });
        }
        show(t, { clock: c.clock, minutesLost: c.minutesLost, calm: c.calm });
      }
      else if (c.t === 'tick') show(0, { clock: c.clock });
      else if (c.t === 'move') {
        var mv = c.cancelled ? art.caught : (art.moves[c.id] || { move: '', ms: 600, land: 300 });
        at(200, function () { oplay(mv); if (c.cancelled) stamp(art.stamp[0], art.stamp[1], 'SAYS NOTHING', 'word grey'); });
        impact = 200 + (c.cancelled ? 300 : mv.land);
        moveEnd = 200 + (c.cancelled ? 700 : mv.ms);
        last = Math.max(last, impact);
      }
      else if (c.t === 'wound') at(impact + 200, function () { kstamp('WOUND', 'word', 1); });
      else if (c.t === 'grab') at(impact, function () { kstamp('GRABBED', 'word grey'); });
      else if (c.t === 'lie') show(impact, { told: c.told });
      else if (c.t === 'lawyer') { at(impact, function () { stamp(art.stamp[0], art.stamp[1], 'LAWYER', 'word'); }); show(impact, { countdown: c.turns }); }
      else if (c.t === 'turn') {
        t = Math.max(impact + 560, moveEnd - 250, last);
        var mv2 = E.moveView(run, 0);
        show(t, { hold: false, calm: 0, turn: c.n, countdown: run.fight.enemy.countdown, move: mv2 ? assign(mv2, { cancelled: false }) : null });
        at(t, dealIn);
        last = t + 380;
      }
      else if (c.t === 'end') {
        t = Math.max(last, landAt) + 380;
        at(t, function () { down(run, c.result, c.kind); }, true);
        endAt = t + 1200;
      }
    });

    var total = endAt > 0 ? endAt : last + (kind === 'end' ? 120 : 160);
    var line = { steps: steps, timers: [], block: kind === 'end' || endAt > 0 };
    steps.forEach(function (s) {
      line.timers.push(setTimeout(function () { if (ui.line === line && !s.done) { s.done = true; s.fn(); } }, s.t));
    });
    line.timers.push(setTimeout(function () { if (ui.line === line) { finishLine(); render(); } }, total));
    ui.line = line;
    ui.lag = before;
  }

  // ------------------------------------------------------------ doing things
  function drain(run) { return run.cues.splice(0); }
  function startRun(seed) {
    var s = seed;
    if (s === null || s === undefined || s === '' || isNaN(Number(s))) s = Math.floor(Math.random() * 1e9);
    ui.runNo++;
    ui.run = E.newRun(DATA, { seed: Number(s), nerve: settings.nerve, draw: settings.draw });
    ui.overlay = null; ui.choice = null; ui.burning = false;
    newFightCheck(ui.run);
  }
  // A fight has just begun: deal its first hand in.
  function newFightCheck(run) {
    if (drain(run).some(function (c) { return c.t === 'fight'; })) ui.dealNext = true;
  }

  // With animations off: say what he did in a short notice (the notebook has it all).
  function reportSince(run, mark) {
    var lines = run.log.slice(mark).filter(function (l) {
      return ['them', 'bad', 'lie', 'good', 'echo', 'hit', 'head'].indexOf(l.kind) >= 0;
    });
    if (!lines.length) return;
    toast(lines.slice(0, 9).map(function (l) {
      return '<div' + (l.kind === 'bad' || l.kind === 'lie' ? ' class="bad"' : '') + '>' + esc(l.text) + '</div>';
    }).join(''), 2600 + 350 * lines.length);
  }

  function clickCard(uid, choice) {
    var run = ui.run;
    var slot = grabSlot(uid);
    if (ui.burning) {
      var r = E.useLighter(run, uid);
      ui.burning = false;
      if (!r.ok) toast(esc(r.why));
      else { drain(run); flyCard(slot, 'burn'); }
      return;
    }
    var card = run.fight.hand.filter(function (c) { return c.uid === uid; })[0];
    var before = snapshot(run);
    var res = E.playCard(run, uid, choice);
    if (res.needChoice) {
      ui.choice = { uid: uid, info: res.choice, name: card ? DATA.cards[card.id].name : 'Evidence' };
      ui.overlay = 'choice';
    } else if (!res.ok) {
      toast(esc(res.why || 'That can no longer be played.'));
    } else {
      var cues = drain(run);
      if (settings.motion) {
        var played = cues.filter(function (c) { return c.t === 'play'; })[0];
        flyCard(slot, played ? played.to : 'discard');
        animate(run, cues, before, 'play');
      }
    }
  }

  function onClick(ev) {
    var el = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!el || !stage.contains(el)) {
      if (ui.line && ui.line.block && stage.contains(ev.target)) { finishLine(); render(); }   // click anywhere to skip
      return;
    }
    var act = el.getAttribute('data-act');
    var run = ui.run;
    var n = Number(el.getAttribute('data-n'));

    hideToast();   // any click clears the last notice
    // A click while something is still playing out skips to the end of it first.
    if (ui.line) {
      var blocked = ui.line.block;
      finishLine();
      if (blocked) { render(); return; }
    }
    if (act === 'veil') { if (ev.target !== el) return; act = 'close'; }   // a click on the dark surround closes the pop-up

    if (act === 'start') startRun(ui.seedText);
    else if (act === 'soon') { render(); toast('Not in Prototype 1. Only NEW NIGHT and SETTINGS work for now.', 2600); return; }
    else if (act === 'again') startRun(null);
    else if (act === 'replay') startRun(run.seed);
    else if (act === 'title') { ui.run = null; ui.overlay = null; }
    else if (act === 'set-nerve') { settings.nerve = n; saveSettings(); }
    else if (act === 'set-draw') { settings.draw = n; saveSettings(); }
    else if (act === 'set-guilt') { settings.showGuilt = n === 1; saveSettings(); }
    else if (act === 'set-motion') { settings.motion = n === 1; saveSettings(); }
    else if (act === 'open') { ui.overlay = el.getAttribute('data-what'); ui.burning = false; }
    else if (act === 'close') { ui.overlay = null; ui.choice = null; }
    else if (act === 'card') clickCard(Number(el.getAttribute('data-uid')));
    else if (act === 'choose') {
      var c = ui.choice;
      ui.overlay = null; ui.choice = null;
      clickCard(c.uid, el.getAttribute('data-pick'));
    }
    else if (act === 'lighter') {
      if (E.lighterLeft(run) <= 0) toast('The lighter is spent for this fight.');
      else if (!run.fight.hand.length) toast('No cards in your hand to burn.');
      else ui.burning = !ui.burning;
    }
    else if (act === 'end') {
      ui.burning = false;
      var mark = run.log.length, before = snapshot(run);
      E.endTurn(run);
      var cues = drain(run);
      if (settings.motion) animate(run, cues, before, 'end');
      else reportSince(run, mark);
    }
    else if (act === 'reward') { E.pickReward(run, n); newFightCheck(run); }
    else if (act === 'continue') { E.continueRun(run); newFightCheck(run); }
    render();
  }

  // ------------------------------------------------------------ start up
  window.addEventListener('resize', fitStage);
  window.addEventListener('error', function (e) { showError(e.error || e.message); });
  try {
    if (!DATA) throw new Error('data.js did not load. Check it for a typo (a missing comma or quote mark).');
    if (!E) throw new Error('engine.js did not load.');
    if (!SET || !ART) throw new Error('set.js or art.js did not load.');
    E.checkData(DATA);
    loadSettings();
    ui.seedText = seedFromAddress();
    stage.addEventListener('click', onClick);
    stage.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'seedbox') ui.seedText = ev.target.value.replace(/[^0-9]/g, '');
    });
    stage.addEventListener('mousemove', titleDrift);
    stage.addEventListener('mouseleave', function () { titleDrift(null); });
    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && ui.overlay) { ui.overlay = null; ui.choice = null; ui.burning = false; render(); }
    });
    fitStage();
    render();
  } catch (err) {
    showError(err);
  }
})();
