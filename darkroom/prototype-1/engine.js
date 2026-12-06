// ============================================================================
//  DARKROOM — PROTOTYPE 1 — THE RULES (no screen code)
// ============================================================================
//  Everything about how the game works: the clock, drawing, playing cards,
//  echoes, lies, the opponent's turn, rewards, winning and losing.
//  Nothing here touches the page (that's ui.js), so Node can load this file
//  too and the tests can check every rule.  All numbers come from data.js.
//
//  How a turn goes:
//    START   Nerve refills, Calm resets -> draw -> a Grab locks a card ->
//            echoes replay (free ghost copies)
//    PLAY    you play cards, and may burn one card with the lighter
//    END     Deja vu picks what to echo -> unplayed cards are discarded
//            (not Hold cards) -> the clock moves 3 minutes -> the lawyer's
//            countdown drops -> the opponent does the move that was showing
//            -> his next move is rolled and shown
// ============================================================================

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DarkroomEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ------------------------------------------------------------ seeded dice
  // The same seed always gives the same shuffles and rolls, so a run can be replayed.
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(run, list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(run.rng() * (i + 1));
      const t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }
  // Roll on a table of [{ id, name, weight }]. Returns the pick, the roll and the odds as text.
  function rollTable(run, table) {
    const total = table.reduce(function (s, e) { return s + e.weight; }, 0);
    const roll = run.rng();
    let x = roll * total;
    let pick = table[table.length - 1];
    for (let i = 0; i < table.length; i++) {
      x -= table[i].weight;
      if (x < 0) { pick = table[i]; break; }
    }
    const odds = table.map(function (e) { return e.name + ' ' + Math.round((100 * e.weight) / total) + '%'; }).join(', ');
    return { id: pick.id, name: pick.name, roll: roll, odds: odds };
  }

  // ------------------------------------------------------------ small helpers
  function log(run, text, kind) { run.log.push({ text: text, kind: kind || '' }); }
  // Cues: a plain list of "what just happened" notes (who hit whom, for how much).
  // The rules never read it. The screen empties it after every click and uses it
  // to time the puppets, stamps and flying cards. Each cue is { t: 'name', ... }.
  function cue(run, c) { run.cues.push(c); }
  function toldCopy(en) {
    return en.told.map(function (l) { return { name: l.name, tag: l.tag, block: l.block, left: l.left }; });
  }
  function cardDef(run, id) { return run.data.cards[id]; }
  function enemyDef(run) { return run.data.enemies[run.fight.enemyId]; }
  function fightOn(run) { return run.screen === 'fight' && run.fight && !run.fight.over; }
  function hasKeyword(def, k) { return !!(def.keywords && def.keywords.indexOf(k) >= 0); }
  function hasEffect(def, name) { return def.effects.some(function (e) { return e.do === name; }); }
  function makeCard(run, id) {
    if (!run.data.cards[id]) throw new Error("Unknown card '" + id + "'");
    return { uid: run.nextUid++, id: id };
  }
  function clockText(minutes) {
    const m = ((minutes % 1440) + 1440) % 1440;
    const h24 = Math.floor(m / 60);
    const mm = m % 60;
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + (h24 < 12 ? ' am' : ' pm');
  }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  // ------------------------------------------------------------ checking data.js
  function checkData(data) {
    const bad = [];
    const need = function (ok, msg) { if (!ok) bad.push(msg); };
    const CARD_FX = ['damage', 'calm', 'draw', 'loseMinutes', 'guilt', 'edge', 'evidence', 'echoSelf', 'echoLastOther', 'replayLast', 'whenStrike', 'peek'];
    const MOVE_FX = ['minutes', 'wound', 'grab', 'block', 'lawyer'];
    const SIDES = ['street', 'interrogation', 'both', 'none'];
    const papers = Object.keys((data.reward && data.reward.paperOdds) || {});
    Object.keys(data.cards || {}).forEach(function (id) {
      const c = data.cards[id];
      need(SIDES.indexOf(c.worksIn) >= 0, 'cards.' + id + ': worksIn must be one of ' + SIDES.join(', ') + '.');
      need(typeof c.cost === 'number', 'cards.' + id + ': cost must be a number.');
      need(papers.indexOf(c.paper) >= 0, 'cards.' + id + ": paper must be one of " + papers.join(', ') + '.');
      (c.effects || []).forEach(function (e) { need(CARD_FX.indexOf(e.do) >= 0, 'cards.' + id + ": unknown effect '" + e.do + "'."); });
    });
    (data.startingDeck || []).forEach(function (row) { need(data.cards[row[0]], "startingDeck: there is no card called '" + row[0] + "'."); });
    (data.reward.slice || []).forEach(function (id) { need(data.cards[id], "reward.slice: there is no card called '" + id + "'."); });
    (data.sequence || []).forEach(function (s) { need(s === 'reward' || data.enemies[s], "sequence: there is no enemy called '" + s + "'."); });
    Object.keys(data.enemies || {}).forEach(function (id) {
      const en = data.enemies[id];
      need(en.kind === 'street' || en.kind === 'interrogation', 'enemies.' + id + ": kind must be 'street' or 'interrogation'.");
      need(en.health > 0, 'enemies.' + id + ': health must be more than 0.');
      Object.keys(en.moves || {}).forEach(function (mid) {
        const m = en.moves[mid];
        need(m.odds > 0, 'enemies.' + id + '.moves.' + mid + ': odds must be more than 0.');
        (m.effects || []).forEach(function (e) { need(MOVE_FX.indexOf(e.do) >= 0, 'enemies.' + id + '.moves.' + mid + ": unknown effect '" + e.do + "'."); });
      });
    });
    need(data.cards.wound, "cards: the 'wound' card is missing (Heavy swing needs it).");
    if (bad.length) throw new Error('Problem in data.js:\n - ' + bad.join('\n - '));
  }

  // ------------------------------------------------------------ text written from the numbers
  // Hidden Guilt is never printed. Keywords (Burn, Hold) are shown as stamps by the UI.
  function cardText(data, id) {
    const c = data.cards[id];
    if (c.worksIn === 'none') return "Can't be played.";
    const parts = [];
    let heldEvidence = null;
    c.effects.forEach(function (e) {
      if (e.do === 'damage') {
        const t = e.times || 1;
        parts.push(e.amount + ' damage' + (t === 2 ? ' twice' : t > 2 ? ' ' + t + ' times' : '') + '.');
        if (heldEvidence) { parts.push(heldEvidence); heldEvidence = null; }
      }
      if (e.do === 'calm') parts.push('Prevent ' + e.amount + ' minutes.');
      if (e.do === 'draw') parts.push('Draw ' + e.amount + '.');
      if (e.do === 'loseMinutes') parts.push('Lose ' + e.amount + ' minutes.');
      if (e.do === 'edge') parts.push('Gain ' + e.amount + ' Edge.');
      if (e.do === 'evidence') {
        heldEvidence = 'If the shown move is a ' + e.tag + ' lie, cancel it and deal +' + e.bonus +
          '. Or tear down a told ' + e.tag + ' lie for +' + Math.floor(e.bonus / 2) + '.';
      }
      if (e.do === 'echoSelf') parts.push('It echoes next turn.');
      if (e.do === 'echoLastOther') parts.push('At the start of next turn, replay the last other card you played this turn.');
      if (e.do === 'replayLast') parts.push('Replay the last card you played this turn.');
      if (e.do === 'whenStrike') parts.push('Whenever you play a Strike, prevent ' + e.calm + ' minutes this turn.');
      if (e.do === 'peek') parts.push("See the suspect's next " + (e.moves === 2 ? 'two' : e.moves) + ' moves after the shown one.');
    });
    if (heldEvidence) parts.push(heldEvidence);
    if (c.costLessPerStrike) parts.push('Costs ' + c.costLessPerStrike + " less for each Strike you've played this turn.");
    return parts.join(' ');
  }

  function moveText(data, enemyId, moveId) {
    const en = data.enemies[enemyId];
    const m = en.moves[moveId];
    const parts = [];
    m.effects.forEach(function (e) {
      if (e.do === 'minutes') parts.push(plural(e.amount, 'minute'));
      if (e.do === 'wound') parts.push('and a Wound');
      if (e.do === 'grab') parts.push("one card in your next hand can't be played");
      if (e.do === 'block') parts.push('once told, blocks the next ' + e.amount + ' damage');
      if (e.do === 'lawyer') parts.push('he walks out in ' + plural(e.turns, 'turn') + ' unless you break him first');
    });
    return parts.join(' ');
  }

  // ------------------------------------------------------------ starting a run
  // options: { seed, nerve, draw }  (nerve and draw are the test panel's switches)
  function newRun(data, options) {
    checkData(data);
    const o = options || {};
    const seed = o.seed == null ? Math.floor(Math.random() * 1e9) : o.seed;
    const run = {
      data: data,
      seed: seed,
      rng: makeRng(seed),
      nervePerTurn: o.nerve || data.rules.nervePerTurn,
      cardsDrawn: o.draw || data.rules.cardsDrawn,
      clock: data.rules.startHour * 60 + data.rules.startMinute,
      guilt: 0,            // hidden from the player
      deck: [],            // every card you own, for the whole run
      nextUid: 1,
      step: -1,
      screen: null,        // 'fight' | 'reward' | 'between' | 'summary'
      fight: null,
      reward: null,
      between: null,
      picked: null,        // the reward card you took
      results: [],         // one entry per finished fight
      woundsTaken: 0,
      outcome: null,       // 'won' | 'lost'
      log: [],
      cues: [],            // see cue() above: for the screen only
    };
    log(run, 'Seed ' + seed + ' · Nerve ' + run.nervePerTurn + ' · draw ' + run.cardsDrawn + '. Add ?seed=' + seed + ' to the address to replay this run.', 'seed');
    data.startingDeck.forEach(function (row) {
      for (let i = 0; i < row[1]; i++) run.deck.push(makeCard(run, row[0]));
    });
    nextStep(run, false);
    return run;
  }

  function nextStep(run, wonLastFight) {
    run.step++;
    const step = run.data.sequence[run.step];
    if (step === undefined) return finish(run);
    if (step === 'reward') {
      if (wonLastFight) return startReward(run);
      return nextStep(run, false);
    }
    startFight(run, step);
  }

  function finish(run) {
    const last = run.results[run.results.length - 1];
    run.outcome = last && (last.result === 'won' || last.result === 'cracked') ? 'won' : 'lost';
    run.screen = 'summary';
    log(run, 'The run ends at ' + clockText(run.clock) + '.', 'head');
  }

  // After a street knockout the game waits on a "you wake up later" notice.
  function continueRun(run) {
    if (run.screen !== 'between') return;
    run.between = null;
    nextStep(run, false);
  }

  // ------------------------------------------------------------ reward
  // Each offer: roll the paper first. If no card of that paper is left on that
  // side, roll again. Then pick evenly among the cards that fit. No duplicates.
  function startReward(run) {
    const R = run.data.reward;
    const offered = [];
    log(run, 'Reward: pick 1 of ' + R.offers.length + '.', 'head');
    R.offers.forEach(function (side, n) {
      const fits = function (id) {
        const w = run.data.cards[id].worksIn;
        return offered.indexOf(id) < 0 && (side === 'any' || w === side || w === 'both');
      };
      const table = Object.keys(R.paperOdds).map(function (p) { return { id: p, name: run.data.paperNames[p] || p, weight: R.paperOdds[p] }; });
      let pick = null;
      for (let tries = 0; tries < 60 && !pick; tries++) {
        const r = rollTable(run, table);
        const pool = R.slice.filter(function (id) { return fits(id) && run.data.cards[id].paper === r.id; });
        if (!pool.length) {
          log(run, 'Offer ' + (n + 1) + ' paper roll ' + r.roll.toFixed(3) + ' → ' + r.name + ' (' + r.odds + '): none left, roll again.', 'roll');
          continue;
        }
        const cr = run.rng();
        pick = pool[Math.floor(cr * pool.length)];
        log(run, 'Offer ' + (n + 1) + ' (' + (side === 'any' ? 'anything' : side + ' side') + ') paper roll ' + r.roll.toFixed(3) + ' → ' + r.name +
          ' (' + r.odds + '); card roll ' + cr.toFixed(3) + ' → ' + run.data.cards[pick].name + ' (1 of ' + pool.length + ').', 'roll');
      }
      if (!pick) pick = R.slice.filter(fits)[0];   // only if the slice is nearly empty
      if (pick) offered.push(pick);
    });
    run.reward = { choices: offered };
    run.screen = 'reward';
  }

  function pickReward(run, index) {
    if (run.screen !== 'reward') return { ok: false, why: 'No reward to pick.' };
    const id = run.reward.choices[index];
    if (!id) return { ok: false, why: 'No such offer.' };
    run.deck.push(makeCard(run, id));
    run.picked = id;
    run.reward = null;
    log(run, 'You take ' + run.data.cards[id].name + '.', 'good');
    nextStep(run, false);
    return { ok: true };
  }

  // ------------------------------------------------------------ fights
  function startFight(run, enemyId) {
    const e = run.data.enemies[enemyId];
    run.screen = 'fight';
    run.fight = {
      enemyId: enemyId,
      kind: e.kind,
      turn: 0,
      enemy: {
        hp: e.health, max: e.health,
        queue: [],          // queue[0] is the shown move; the rest are rolled ahead (Press pass)
        revealed: 0,        // how many moves after the shown one the player can see
        history: [],        // moves already shown and done
        cancelled: false,   // the shown lie was cancelled by Evidence
        told: [],           // told lies, oldest first: { name, tag, block, left }
        caught: 0,          // lies cancelled or torn down
        countdown: null,    // the lawyer: turns left
      },
      draw: shuffle(run, run.deck),
      hand: [], discard: [], burned: [], habits: [],
      nerve: 0, calm: 0, edge: 0,
      strikes: 0,           // Strikes played this turn (echoes and replays count)
      whenStrikeCalm: 0,    // from Guard up
      minutesLost: 0,       // the knockout count: hits, Stalls, own costs. Not the 3-minute ticks.
      played: [],           // cards played this turn, in order (ghost copies included)
      pendingEchoOther: [], // Deja vu played this turn: decided at the end of the turn
      echoNext: [],         // ghost copies waiting for the start of next turn
      grabPending: false, lockedUid: null,
      lighterUsed: 0,
      woundsTaken: 0,
      koPending: false, cracked: false,
      over: false, result: null,
    };
    log(run, (e.kind === 'street' ? 'Street fight: ' : 'Interrogation: ') + e.name + ' · ' + e.place + ' · ' + clockText(run.clock) + '.', 'head');
    cue(run, { t: 'fight', enemyId: enemyId });
    rollMove(run);
    startTurn(run);
  }

  // Roll one more move onto the end of the opponent's queue.
  // He never shows the same move three turns running, and "once" moves only once.
  function rollMove(run) {
    const f = run.fight;
    const en = f.enemy;
    const moves = enemyDef(run).moves;
    const ids = Object.keys(moves);
    const trail = en.history.concat(en.queue);
    const n = trail.length;
    const banned = n >= 2 && trail[n - 1] === trail[n - 2] ? trail[n - 1] : null;
    const onceUsed = function (id) { return moves[id].once && trail.indexOf(id) >= 0; };
    let options = ids.filter(function (id) { return id !== banned && !onceUsed(id); });
    if (!options.length) options = ids.filter(function (id) { return !onceUsed(id); });
    if (!options.length) options = ids;
    const r = rollTable(run, options.map(function (id) { return { id: id, name: moves[id].name, weight: moves[id].odds }; }));
    const ahead = en.queue.length;
    let note = '';
    if (banned) note += ' ' + moves[banned].name + ' left out: shown twice running.';
    ids.forEach(function (id) { if (onceUsed(id)) note += ' ' + moves[id].name + ' left out: once per fight.'; });
    log(run, 'Odds roll ' + r.roll.toFixed(3) + ' → ' + r.name + (ahead ? ' (' + ahead + ' move' + (ahead === 1 ? '' : 's') + ' ahead)' : '') + ' · ' + r.odds + '.' + note, 'roll');
    en.queue.push(r.id);
    return r.id;
  }

  function drawCards(run, n) {
    const f = run.fight;
    for (let i = 0; i < n; i++) {
      if (f.hand.length >= run.data.rules.handLimit) {
        log(run, 'Hand is full (' + run.data.rules.handLimit + '): ' + plural(n - i, 'draw') + ' skipped.', 'dim');
        return;
      }
      if (!f.draw.length) {
        if (!f.discard.length) return;
        f.draw = shuffle(run, f.discard);
        f.discard = [];
        log(run, 'The discard pile is shuffled into the draw pile.', 'dim');
      }
      f.hand.push(f.draw.pop());
    }
  }

  function usableHere(run, card) {
    const w = cardDef(run, card.id).worksIn;
    return w === 'both' || w === run.fight.kind;
  }
  function cardCost(run, card) {
    const d = cardDef(run, card.id);
    const less = (d.costLessPerStrike || 0) * (run.fight ? run.fight.strikes : 0);
    return Math.max(0, d.cost - less);
  }
  // Why a card can't be played right now, or null if it can.
  function whyNot(run, uid) {
    if (!fightOn(run)) return 'No fight is going on.';
    const f = run.fight;
    const card = f.hand.find(function (c) { return c.uid === uid; });
    if (!card) return 'That card is not in your hand.';
    const d = cardDef(run, card.id);
    if (d.worksIn === 'none') return d.name + " can't be played.";
    if (!usableHere(run, card)) return d.worksIn === 'street' ? 'A street card: no use in an interrogation.' : 'An interrogation card: no use in a street fight.';
    if (f.lockedUid === uid) return 'Grabbed: this card is locked this turn.';
    if (cardCost(run, card) > f.nerve) return 'Not enough Nerve.';
    return null;
  }

  function startTurn(run) {
    const f = run.fight;
    f.turn++;
    f.nerve = run.nervePerTurn;
    f.calm = 0;
    f.strikes = 0;
    f.played = [];
    f.pendingEchoOther = [];
    f.lockedUid = null;
    log(run, 'Turn ' + f.turn + ' · ' + clockText(run.clock), 'turn');

    drawCards(run, run.cardsDrawn);
    cue(run, { t: 'turn', n: f.turn });

    if (f.grabPending) {
      f.grabPending = false;
      const options = f.hand.filter(function (c) { return usableHere(run, c); });
      if (options.length) {
        const c = options[Math.floor(run.rng() * options.length)];
        f.lockedUid = c.uid;
        cue(run, { t: 'locked', uid: c.uid });
        log(run, 'Grabbed: ' + cardDef(run, c.id).name + " can't be played this turn.", 'bad');
      } else {
        log(run, 'He grabs at you, but nothing in your hand could be played anyway.', 'dim');
      }
    }

    // Echoes: ghost copies replay for free, in the order they were set up.
    const ghosts = f.echoNext;
    f.echoNext = [];
    for (let i = 0; i < ghosts.length; i++) {
      if (f.over) return;
      const g = ghosts[i];
      log(run, 'Echo: ' + cardDef(run, g.id).name + ' replays.', 'echo');
      cue(run, { t: 'echo', id: g.id });
      const entry = { id: g.id, ghost: true };
      f.played.push(entry);
      resolve(run, g.id, { entry: entry, source: g.source === 'self' ? 'selfEcho' : 'echo', depth: 0 });
      settle(run);
    }
  }

  // What an Evidence effect could do right now.
  function evidenceOptions(run, eff) {
    const en = run.fight.enemy;
    const move = enemyDef(run).moves[en.queue[0]];
    return {
      cancel: !!(move && move.lie === eff.tag && !en.cancelled),
      tear: en.told.some(function (l) { return l.tag === eff.tag; }),
    };
  }
  // The card a "replay the last card" effect would copy: the last card played
  // this turn before `entry`, skipping other replay cards.
  function replayTarget(run, entry) {
    const f = run.fight;
    let i = entry ? f.played.indexOf(entry) : f.played.length;
    if (i < 0) i = f.played.length;
    for (i = i - 1; i >= 0; i--) {
      if (!hasEffect(cardDef(run, f.played[i].id), 'replayLast')) return f.played[i].id;
    }
    return null;
  }
  // If playing this card would hit an Evidence effect that could BOTH cancel the
  // shown lie and tear down a told one, the player has to choose. Returns the two bonuses.
  function evidenceChoice(run, cardId) {
    let d = cardDef(run, cardId);
    if (hasEffect(d, 'replayLast')) {
      const t = replayTarget(run, null);
      if (!t) return null;
      d = cardDef(run, t);
    }
    const eff = d.effects.find(function (e) { return e.do === 'evidence'; });
    if (!eff) return null;
    const o = evidenceOptions(run, eff);
    if (!(o.cancel && o.tear)) return null;
    return { tag: eff.tag, cancelBonus: eff.bonus, tearBonus: Math.floor(eff.bonus / 2) };
  }

  // choice: 'cancel' or 'tear', only needed when evidenceChoice() says so.
  function playCard(run, uid, choice) {
    const why = whyNot(run, uid);
    if (why) return { ok: false, why: why };
    const f = run.fight;
    const i = f.hand.findIndex(function (c) { return c.uid === uid; });
    const card = f.hand[i];
    const d = cardDef(run, card.id);
    const need = evidenceChoice(run, card.id);
    if (need && choice !== 'cancel' && choice !== 'tear') return { ok: false, needChoice: true, choice: need };

    f.nerve -= cardCost(run, card);
    f.hand.splice(i, 1);
    log(run, 'You play ' + d.name + '.', 'you');
    const entry = { id: card.id, ghost: false };
    f.played.push(entry);
    const played = { t: 'play', uid: card.uid, id: card.id, to: 'discard' };
    cue(run, played);
    resolve(run, card.id, { entry: entry, source: 'hand', choice: choice, depth: 0 });

    // Where the real card goes afterwards.
    if (d.type === 'Habit') { f.habits.push(card); played.to = 'habit'; }
    else if (hasKeyword(d, 'burn')) { f.burned.push(card); played.to = 'burn'; log(run, d.name + ' burns: gone until the fight ends.', 'dim'); }
    else f.discard.push(card);

    settle(run);
    return { ok: true };
  }

  // Carry out a card's effects. Used for normal plays, ghost echoes and replays.
  function resolve(run, cardId, ctx) {
    const f = run.fight;
    const en = f.enemy;
    const d = cardDef(run, cardId);
    if (ctx.depth > 20) return;
    const stopped = function () { return f.over || f.koPending || f.cracked || en.hp <= 0; };
    cue(run, { t: 'act', id: cardId, type: d.type, source: ctx.source });

    if (d.type === 'Strike') {
      f.strikes++;
      if (f.whenStrikeCalm > 0) {
        f.calm += f.whenStrikeCalm;
        cue(run, { t: 'calm', calm: f.calm });
        log(run, 'Guard up: +' + f.whenStrikeCalm + ' Calm (' + f.calm + ').', 'good');
      }
    }

    let bonus = 0;   // Evidence bonus waiting to ride on the next hit
    for (let k = 0; k < d.effects.length; k++) {
      const e = d.effects[k];
      // Once the fight is decided, nothing else on the card happens, except Guilt:
      // a Dirty card that lands the last blow still counts against you.
      if (stopped() && e.do !== 'guilt') continue;
      switch (e.do) {
        case 'damage': {
          const times = e.times || 1;
          for (let t = 0; t < times && !stopped(); t++) {
            dealDamage(run, e.amount + f.edge + bonus);
            bonus = 0;
          }
          break;
        }
        case 'calm':
          f.calm += e.amount;
          cue(run, { t: 'calm', calm: f.calm });
          log(run, '+' + e.amount + ' Calm (' + f.calm + ' minutes covered this turn).', 'good');
          break;
        case 'draw': drawCards(run, e.amount); break;
        case 'loseMinutes': loseMinutes(run, e.amount, 'own'); break;
        case 'guilt': run.guilt += e.amount; break;   // hidden: no log line
        case 'edge':
          f.edge += e.amount;
          log(run, '+' + e.amount + ' Edge (' + f.edge + '): every hit deals that much more.', 'good');
          break;
        case 'evidence': {
          const o = evidenceOptions(run, e);
          let pick = null;
          if (ctx.choice === 'cancel' && o.cancel) pick = 'cancel';
          else if (ctx.choice === 'tear' && o.tear) pick = 'tear';
          else if (o.cancel) pick = 'cancel';
          else if (o.tear) pick = 'tear';
          if (pick === 'cancel') {
            const move = enemyDef(run).moves[en.queue[0]];
            en.cancelled = true;
            en.caught++;
            bonus = e.bonus;
            log(run, 'Caught! His ' + move.name + ' is cancelled before he can tell it: +' + e.bonus + ' damage. (Lies caught: ' + en.caught + ')', 'good');
          } else if (pick === 'tear') {
            const idx = en.told.findIndex(function (l) { return l.tag === e.tag; });
            const lie = en.told.splice(idx, 1)[0];
            en.caught++;
            bonus = Math.floor(e.bonus / 2);
            log(run, 'Torn down: his told ' + lie.name + ' (' + lie.left + ' block left) is gone: +' + bonus + ' damage. (Lies caught: ' + en.caught + ')', 'good');
          }
          if (pick) cue(run, { t: 'caught', how: pick, caught: en.caught, told: toldCopy(en) });
          const crackAt = enemyDef(run).crackAt;
          if (pick && crackAt && en.caught >= crackAt) {
            f.cracked = true;
            log(run, enemyDef(run).name + ' is caught in ' + en.caught + ' lies. He cracks on the spot.', 'head');
          }
          break;
        }
        case 'echoSelf':
          // The card's own echo doesn't echo itself again.
          if (ctx.source !== 'selfEcho') {
            f.echoNext.push({ id: cardId, source: 'self' });
            log(run, d.name + ' will echo next turn.', 'echo');
          }
          break;
        case 'echoLastOther':
          f.pendingEchoOther.push(cardId);
          log(run, d.name + ': at the end of the turn, your last other card is set to echo.', 'echo');
          break;
        case 'replayLast': {
          const target = replayTarget(run, ctx.entry);
          if (!target) { log(run, d.name + ': nothing to replay.', 'dim'); break; }
          log(run, d.name + ': ' + cardDef(run, target).name + ' replays.', 'echo');
          const entry = { id: target, ghost: true };
          f.played.push(entry);
          resolve(run, target, { entry: entry, source: 'replay', choice: ctx.choice, depth: ctx.depth + 1 });
          break;
        }
        case 'whenStrike':
          f.whenStrikeCalm += e.calm;
          log(run, d.name + ': each Strike now prevents ' + f.whenStrikeCalm + ' minutes that turn.', 'good');
          break;
        case 'peek': {
          while (en.queue.length < 1 + e.moves) rollMove(run);
          en.revealed = Math.max(en.revealed, e.moves);
          const names = en.queue.slice(1, 1 + e.moves).map(function (id) { return enemyDef(run).moves[id].name; });
          log(run, d.name + ': after the shown move he will ' + names.join(', then ') + '.', 'good');
          break;
        }
      }
    }
    if (bonus > 0 && !f.cracked && !f.over) dealDamage(run, bonus);
  }

  // Damage to Grit or Composure. Told lies soak it up first, oldest first.
  function dealDamage(run, amount) {
    const f = run.fight;
    const en = f.enemy;
    const stat = f.kind === 'street' ? 'Grit' : 'Composure';
    let left = amount;
    while (left > 0 && en.told.length) {
      const lie = en.told[0];
      const blocked = Math.min(lie.left, left);
      lie.left -= blocked;
      left -= blocked;
      if (lie.left <= 0) {
        en.told.shift();
        log(run, 'His ' + lie.name + ' blocks ' + blocked + ' and is used up.', 'lie');
      } else {
        log(run, 'His ' + lie.name + ' blocks ' + blocked + ' (' + lie.left + ' left).', 'lie');
      }
    }
    if (left > 0) {
      en.hp = Math.max(0, en.hp - left);
      log(run, left + ' damage to his ' + stat + ' (' + en.hp + '/' + en.max + ').', 'hit');
    }
    cue(run, { t: 'hit', amount: left, blocked: amount - left, hp: en.hp, told: toldCopy(en) });
  }

  // Minutes lost. from: 'enemy' (Calm prevents them) or 'own' (a card's cost: always paid).
  // Both move the clock and count toward the knockout.
  function loseMinutes(run, amount, from) {
    const f = run.fight;
    let lost = amount;
    if (from === 'enemy') {
      const saved = Math.min(f.calm, amount);
      f.calm -= saved;
      lost = amount - saved;
      log(run, saved ? 'Calm saves ' + plural(saved, 'minute') + '. You lose ' + lost + '.' : 'You lose ' + plural(lost, 'minute') + '.', lost ? 'bad' : 'good');
    } else {
      log(run, 'You pay ' + plural(lost, 'minute') + '.', 'bad');
    }
    f.minutesLost += lost;
    run.clock += lost;
    cue(run, { t: 'minutes', from: from, lost: lost, saved: amount - lost, clock: run.clock, minutesLost: f.minutesLost, calm: f.calm });
    if (f.minutesLost >= run.data.rules.knockoutMinutes) f.koPending = true;
  }

  // After each play, echo or enemy move: has the fight ended?
  function settle(run) {
    const f = run.fight;
    if (!f || f.over) return;
    if (f.cracked) return endFight(run, 'cracked');
    if (f.enemy.hp <= 0) return endFight(run, 'won');
    if (f.koPending) return endFight(run, 'knockout');
  }

  function endFight(run, result) {
    const f = run.fight;
    const e = enemyDef(run);
    f.over = true;
    f.result = result;
    cue(run, { t: 'end', result: result, kind: f.kind });
    run.results.push({
      enemyId: f.enemyId, name: e.name, kind: f.kind, result: result,
      minutesLost: f.minutesLost, turns: f.turn, liesCaught: f.enemy.caught, wounds: f.woundsTaken,
      clock: run.clock,
    });
    if (result === 'won') {
      log(run, f.kind === 'street' ? e.name + ' goes down.' : e.name + ' breaks. He talks.', 'head');
      return nextStep(run, true);
    }
    if (result === 'cracked') return nextStep(run, true);
    if (result === 'lawyer') {
      log(run, 'The lawyer arrives. ' + e.name + ' walks out.', 'head');
      return finish(run);
    }
    // knockout
    if (f.kind === 'street') {
      const jump = run.data.rules.streetKnockoutJump;
      const from = run.clock;
      run.clock += jump;
      log(run, 'Knocked out: ' + f.minutesLost + ' minutes lost in one fight. No reward. You wake up ' + jump + ' minutes later, at ' + clockText(run.clock) + '.', 'head');
      run.between = { title: 'Knocked out', from: from, to: run.clock, minutesLost: f.minutesLost, jump: jump, enemy: e.name };
      run.screen = 'between';
      return;
    }
    log(run, 'Knocked out: ' + f.minutesLost + ' minutes lost in one fight. ' + e.name + ' walks.', 'head');
    finish(run);
  }

  // The lighter (keepsake): once per fight, burn a card from your hand.
  function lighterLeft(run) {
    return run.fight ? run.data.rules.lighterUsesPerFight - run.fight.lighterUsed : 0;
  }
  function useLighter(run, uid) {
    if (!fightOn(run)) return { ok: false, why: 'No fight is going on.' };
    const f = run.fight;
    if (lighterLeft(run) <= 0) return { ok: false, why: 'The lighter is spent for this fight.' };
    const i = f.hand.findIndex(function (c) { return c.uid === uid; });
    if (i < 0) return { ok: false, why: 'That card is not in your hand.' };
    const card = f.hand.splice(i, 1)[0];
    f.burned.push(card);
    f.lighterUsed++;
    if (f.lockedUid === uid) f.lockedUid = null;
    cue(run, { t: 'burn', uid: uid, id: card.id });
    log(run, 'The lighter: ' + cardDef(run, card.id).name + ' burns. Gone until the fight ends.', 'you');
    return { ok: true };
  }

  function endTurn(run) {
    if (!fightOn(run)) return;
    const f = run.fight;
    const en = f.enemy;
    const e = enemyDef(run);
    const rules = run.data.rules;

    // 1. Deja vu: the last OTHER card played this turn is set to echo.
    f.pendingEchoOther.forEach(function (echoId) {
      let target = null;
      for (let i = f.played.length - 1; i >= 0; i--) {
        if (f.played[i].id !== echoId) { target = f.played[i].id; break; }
      }
      const name = cardDef(run, echoId).name;
      if (target) {
        f.echoNext.push({ id: target, source: 'other' });
        log(run, name + ': ' + cardDef(run, target).name + ' will echo next turn.', 'echo');
      } else {
        log(run, name + ': no other card was played, so nothing echoes.', 'dim');
      }
    });
    f.pendingEchoOther = [];

    // 2. Unplayed cards are discarded, except Hold cards.
    const kept = [];
    f.hand.forEach(function (c) {
      if (hasKeyword(cardDef(run, c.id), 'hold')) kept.push(c); else f.discard.push(c);
    });
    f.hand = kept;

    // 3. The night clock ticks. This doesn't count toward the knockout.
    run.clock += rules.minutesPerTurn;
    cue(run, { t: 'tick', clock: run.clock });
    log(run, 'End of turn: the clock moves ' + rules.minutesPerTurn + ' minutes, to ' + clockText(run.clock) + '.', 'dim');

    // 4. The lawyer gets closer.
    if (en.countdown !== null) {
      en.countdown--;
      if (en.countdown <= 0) return endFight(run, 'lawyer');
    }

    // 5. The opponent does the move that was showing.
    const moveId = en.queue[0];
    const move = e.moves[moveId];
    cue(run, { t: 'move', id: moveId, cancelled: en.cancelled, lie: !!move.lie, stall: !!move.stall });
    if (en.cancelled) {
      log(run, e.name + ' opens his mouth for his ' + move.name + ', and thinks better of it.', 'good');
    } else {
      log(run, e.name + ': ' + move.name + '.', 'them');
      move.effects.forEach(function (fx) {
        if (fx.do === 'minutes') loseMinutes(run, fx.amount, 'enemy');
        if (fx.do === 'wound') {
          const c = makeCard(run, 'wound');
          run.deck.push(c);
          f.discard.push(c);
          f.woundsTaken++;
          run.woundsTaken++;
          cue(run, { t: 'wound' });
          log(run, 'A Wound goes into your discard pile.', 'bad');
        }
        if (fx.do === 'grab') {
          f.grabPending = true;
          cue(run, { t: 'grab' });
          log(run, 'He has hold of your coat: one card in your next hand will be locked.', 'bad');
        }
        if (fx.do === 'block') {
          en.told.push({ moveId: moveId, name: move.name, tag: move.lie || null, block: fx.amount, left: fx.amount });
          cue(run, { t: 'lie', told: toldCopy(en) });
          log(run, 'The lie is told. It will block the next ' + fx.amount + ' damage.', 'lie');
        }
        if (fx.do === 'lawyer') {
          en.countdown = fx.turns;
          cue(run, { t: 'lawyer', turns: fx.turns });
          log(run, 'He walks out in ' + plural(fx.turns, 'turn') + ' unless you break him first.', 'bad');
        }
      });
    }
    en.history.push(moveId);
    en.queue.shift();
    en.cancelled = false;
    en.revealed = Math.max(0, en.revealed - 1);

    settle(run);
    if (f.over) return;

    // 6. His next move is shown, and your next turn starts.
    if (!en.queue.length) rollMove(run);
    startTurn(run);
  }

  // ------------------------------------------------------------ what the screen reads
  function cardView(run, card) {
    const d = cardDef(run, card.id);
    const inFight = fightOn(run) && run.fight.hand.indexOf(card) >= 0;
    const why = inFight ? whyNot(run, card.uid) : null;
    return {
      uid: card.uid, id: card.id, name: d.name, type: d.type, paper: d.paper, worksIn: d.worksIn,
      cost: inFight ? cardCost(run, card) : d.cost, baseCost: d.cost,
      tag: d.tag || null, keywords: (d.keywords || []).slice(),
      text: cardText(run.data, card.id),
      junk: d.worksIn === 'none',
      dirty: d.type === 'Dirty',
      usable: run.fight && !run.fight.over ? usableHere(run, card) : true,
      locked: !!(inFight && run.fight.lockedUid === card.uid),
      playable: inFight && !why,
      why: why,
    };
  }

  // The shown move (ahead = 0) or a previewed one (1, 2...), ready to print.
  function moveView(run, ahead) {
    const f = run.fight;
    const id = f.enemy.queue[ahead || 0];
    if (!id) return null;
    const m = enemyDef(run).moves[id];
    const minutes = m.effects.filter(function (e) { return e.do === 'minutes'; }).reduce(function (s, e) { return s + e.amount; }, 0);
    const block = m.effects.filter(function (e) { return e.do === 'block'; }).reduce(function (s, e) { return s + e.amount; }, 0);
    return {
      id: id, name: m.name, text: moveText(run.data, f.enemyId, id),
      lie: m.lie || null, stall: !!m.stall, minutes: minutes, block: block,
      wound: m.effects.some(function (e) { return e.do === 'wound'; }),
      cancelled: !ahead && f.enemy.cancelled,
    };
  }

  // Minutes the shown move will cost you after your current Calm.
  function nextHit(run) {
    const v = moveView(run, 0);
    if (!v || v.cancelled) return 0;
    return Math.max(0, v.minutes - run.fight.calm);
  }

  return {
    newRun: newRun, playCard: playCard, endTurn: endTurn, useLighter: useLighter,
    pickReward: pickReward, continueRun: continueRun,
    whyNot: whyNot, cardView: cardView, cardText: cardText, moveText: moveText, moveView: moveView,
    nextHit: nextHit, evidenceChoice: evidenceChoice, lighterLeft: lighterLeft, cardCost: cardCost,
    clockText: clockText, checkData: checkData, makeRng: makeRng,
    // for the tests
    makeCard: makeCard, rollMove: rollMove, dealDamage: dealDamage, settle: settle,
  };
});
