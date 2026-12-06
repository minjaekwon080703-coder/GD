// ============================================================================
//  NOIR DECK — THE RULES
// ============================================================================
//  Everything about how a fight works lives here: drawing, playing cards,
//  the enemy's turn, winning and losing. Nothing in this file draws on the
//  screen (that's ui.js), so the rules can be tested on their own.
//  All the numbers come from data.js.
// ============================================================================

(function (root) {
  'use strict';

  // --------------------------------------------------------------- dice
  // A small random-number generator that can be "seeded", so the same seed
  // always gives the same run. Handy for testing (add ?seed=42 to the URL).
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
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function pickOne(run, list) { return list[Math.floor(run.rng() * list.length)]; }

  // --------------------------------------------------------------- checking data.js
  // Catches typos in data.js early, with a message that says where to look.
  function checkData(data) {
    const problems = [];
    const cardIds = Object.keys(data.cards || {});
    const card = (id, where) => { if (!data.cards[id]) problems.push(`${where}: there is no card called '${id}'.`); };
    const USES = ['street', 'interrogation', 'both', 'none'];
    const CARD_FX = ['damage', 'calm', 'draw', 'guilt', 'evidence', 'echoNextTurn', 'echoNow'];
    const MOVE_FX = ['loseTime', 'addCard', 'grab', 'shield', 'lawyer'];
    for (const [id, n] of data.startingDeck || []) {
      card(id, 'startingDeck');
      if (!(n >= 0)) problems.push(`startingDeck: '${id}' needs a number of copies.`);
    }
    for (const id of data.rewardPool || []) card(id, 'rewardPool');
    for (const id of cardIds) {
      const c = data.cards[id];
      if (!USES.includes(c.use)) problems.push(`cards.${id}: use must be one of ${USES.join(', ')}.`);
      if (typeof c.cost !== 'number') problems.push(`cards.${id}: cost must be a number.`);
      for (const e of c.effects || []) if (!CARD_FX.includes(e.do)) problems.push(`cards.${id}: unknown effect '${e.do}'.`);
    }
    for (const step of data.sequence || []) {
      if (step !== 'reward' && !data.enemies[step]) problems.push(`sequence: there is no enemy called '${step}'.`);
    }
    for (const [id, en] of Object.entries(data.enemies || {})) {
      if (!['street', 'interrogation'].includes(en.kind)) problems.push(`enemies.${id}: kind must be 'street' or 'interrogation'.`);
      if (!Object.keys(en.moves || {}).length) problems.push(`enemies.${id}: needs at least one move.`);
      for (const [mid, m] of Object.entries(en.moves || {})) {
        for (const e of m.effects || []) {
          if (!MOVE_FX.includes(e.do)) problems.push(`enemies.${id}.moves.${mid}: unknown effect '${e.do}'.`);
          if (e.do === 'addCard') card(e.card, `enemies.${id}.moves.${mid}`);
        }
      }
    }
    if ((data.rewardPool || []).length < data.run.rewardChoices) problems.push('rewardPool has fewer cards than rewardChoices.');
    if (problems.length) throw new Error('Problem in data.js:\n - ' + problems.join('\n - '));
  }

  // --------------------------------------------------------------- text for cards and moves
  // Written from the numbers, so changing data.js changes what the card says.
  // Guilt is never mentioned: it's hidden from players.
  function cardText(data, id) {
    const c = data.cards[id];
    if (c.text) return c.text;
    if (c.use === 'none') return "Can't be played. Just takes up space.";
    const what = c.use === 'street' ? 'Grit' : c.use === 'interrogation' ? 'Composure' : 'Grit or Composure';
    const parts = [];
    for (const e of c.effects) {
      if (e.do === 'damage') parts.push(`${e.amount} ${what} damage.`);
      if (e.do === 'calm') parts.push(`Prevent ${e.amount} minutes this turn.`);
      if (e.do === 'draw') parts.push(`Draw ${e.amount} card${e.amount === 1 ? '' : 's'}.`);
      if (e.do === 'evidence') parts.push(`Catch a shown ${e.tag} lie: cancel it, +${e.bonus}.`);
      if (e.do === 'echoNextTurn') parts.push('Next turn, replay the last card you played.');
      if (e.do === 'echoNow') parts.push('Replay the last card you played.');
    }
    return parts.join(' ');
  }

  function moveText(data, enemyId, moveId) {
    const m = data.enemies[enemyId].moves[moveId];
    const parts = [];
    for (const e of m.effects) {
      if (e.do === 'loseTime') parts.push(`−${e.amount} min`);
      if (e.do === 'addCard') parts.push(`+1 ${data.cards[e.card].name} to your deck`);
      if (e.do === 'grab') parts.push('locks 1 card in your next hand');
      if (e.do === 'shield') parts.push(`blocks the next ${e.amount} damage`);
      if (e.do === 'lawyer') parts.push(`starts a ${e.turns}-turn countdown`);
    }
    if (m.lie) parts.push(`(${m.lie} lie)`);
    return parts.join(', ');
  }

  // --------------------------------------------------------------- small helpers
  function def(run, cardOrId) { return run.data.cards[typeof cardOrId === 'string' ? cardOrId : cardOrId.id]; }
  function enemyDef(run) { return run.data.enemies[run.fight.enemyId]; }
  function isEcho(cardDef) { return cardDef.effects.some((e) => e.do === 'echoNextTurn' || e.do === 'echoNow'); }
  function newCard(run, id) {
    if (!run.data.cards[id]) throw new Error(`Unknown card '${id}'`);
    return { uid: run.nextUid++, id };
  }
  function log(run, text, kind) { run.log.push({ text, kind: kind || '' }); }
  function fightOn(run) { return run.screen === 'fight' && !run.fight.over; }

  // Can this card be used in the current fight at all? (Ignores Nerve.)
  function usableHere(run, card) {
    const d = def(run, card);
    if (d.use === 'none') return false;
    return d.use === 'both' || d.use === run.fight.kind;
  }

  // Why a card can't be played right now, or null if it can.
  function whyNot(run, uid) {
    if (!fightOn(run)) return 'No fight going on.';
    const f = run.fight;
    const card = f.hand.find((c) => c.uid === uid);
    if (!card) return 'That card is not in your hand.';
    const d = def(run, card);
    if (d.use === 'none') return `${d.name} can't be played.`;
    if (!usableHere(run, card)) return d.use === 'street' ? 'Street card: no use in an interrogation.' : 'Interrogation card: no use in a street fight.';
    if (f.lockedUid === uid) return 'He has hold of you: this card is locked this turn.';
    if (d.cost > f.nerve) return 'Not enough Nerve.';
    return null;
  }

  // --------------------------------------------------------------- starting a run
  function newRun(data, seed) {
    checkData(data);
    const s = seed == null ? Math.floor(Math.random() * 1e9) : seed;
    const run = {
      data, seed: s, rng: makeRng(s),
      time: data.run.startMinutes,
      guilt: 0,                  // hidden from players
      deck: [],                  // every card you own, for the whole run
      nextUid: 1,
      step: -1,
      screen: null,              // 'fight' | 'reward' | 'won' | 'lost'
      fight: null,
      reward: null,
      result: null,
      log: [],
      stats: { turns: 0, cardsPlayed: 0 },
    };
    for (const [id, n] of data.startingDeck) for (let i = 0; i < n; i++) run.deck.push(newCard(run, id));
    nextStep(run);
    return run;
  }

  function nextStep(run) {
    run.step++;
    const step = run.data.sequence[run.step];
    if (step === undefined) {
      run.screen = 'won';
      run.result = { title: 'He talks.', line: `Felix spills everything with ${run.time} minutes to spare before dawn.` };
      return;
    }
    if (step === 'reward') return startReward(run);
    startFight(run, step);
  }

  // --------------------------------------------------------------- reward
  function startReward(run) {
    const pool = shuffle(run, run.data.rewardPool);
    run.reward = { choices: pool.slice(0, run.data.run.rewardChoices) };
    run.screen = 'reward';
  }
  function pickReward(run, index) {
    if (run.screen !== 'reward') return;
    const id = run.reward.choices[index];
    if (!id) return;
    run.deck.push(newCard(run, id));
    log(run, `You add ${def(run, id).name} to your deck.`, 'good');
    run.reward = null;
    nextStep(run);
  }
  function skipReward(run) {
    if (run.screen !== 'reward') return;
    log(run, 'You take nothing new.');
    run.reward = null;
    nextStep(run);
  }

  // --------------------------------------------------------------- fights
  function startFight(run, enemyId) {
    const e = run.data.enemies[enemyId];
    run.screen = 'fight';
    run.fight = {
      enemyId,
      kind: e.kind,
      enemy: { hp: e.max, max: e.max, shield: 0, nextMove: null, cancelled: false, used: {}, countdown: null },
      draw: shuffle(run, run.deck),  // everything you own, shuffled
      hand: [],
      discard: [],
      nerve: 0,
      calm: 0,
      turn: 0,
      lastPlayed: null,     // last non-Echo card played this fight (for Echo cards)
      dejaVuArmed: false,   // a Deja vu was played this turn
      pendingEcho: null,    // card to replay at the start of next turn
      grabPending: false,   // the Thug grabbed you: lock a card next turn
      lockedUid: null,      // the locked card this turn
      over: false,
    };
    log(run, e.kind === 'street' ? `${e.name} steps out of the fog.` : `${e.name} sits down across the table.`, 'head');
    pickNextMove(run);
    startTurn(run);
  }

  // Choose the enemy's next move: random (weighted by "chance"), never the same
  // move twice in a row, and "oncePerFight" moves only once.
  function pickNextMove(run) {
    const en = run.fight.enemy;
    const moves = enemyDef(run).moves;
    const ids = Object.keys(moves);
    let options = ids.filter((id) => id !== en.nextMove && !(moves[id].oncePerFight && en.used[id]));
    if (!options.length) options = ids.filter((id) => !(moves[id].oncePerFight && en.used[id]));
    if (!options.length) options = ids;
    const total = options.reduce((s, id) => s + (moves[id].chance ?? 1), 0);
    let roll = run.rng() * total;
    let chosen = options[options.length - 1];
    for (const id of options) {
      roll -= moves[id].chance ?? 1;
      if (roll < 0) { chosen = id; break; }
    }
    en.nextMove = chosen;
    en.cancelled = false;
  }

  function drawCards(run, n) {
    const f = run.fight;
    for (let i = 0; i < n; i++) {
      if (!f.draw.length) {
        if (!f.discard.length) break;
        f.draw = shuffle(run, f.discard);
        f.discard = [];
        log(run, 'You shuffle your discard pile back into your deck.', 'dim');
      }
      f.hand.push(f.draw.pop());
    }
  }

  function startTurn(run) {
    const f = run.fight;
    f.turn++;
    run.stats.turns++;
    f.nerve = run.data.run.nervePerTurn;
    f.calm = 0;
    f.lockedUid = null;
    log(run, `Turn ${f.turn}`, 'turn');

    // Deja vu from last turn goes off first.
    if (f.pendingEcho) {
      const id = f.pendingEcho;
      f.pendingEcho = null;
      log(run, `Deja vu: ${def(run, id).name} happens again.`, 'echo');
      resolve(run, def(run, id));
      checkFightOver(run);
      if (!fightOn(run)) return;
    }

    drawCards(run, run.data.run.handSize);

    if (f.grabPending) {
      f.grabPending = false;
      const options = f.hand.filter((c) => usableHere(run, c));
      if (options.length) {
        const c = pickOne(run, options);
        f.lockedUid = c.uid;
        log(run, `He's got hold of you: ${def(run, c).name} is locked this turn.`, 'bad');
      } else {
        log(run, "He grabs at you, but there's nothing in your hand worth locking.", 'dim');
      }
    }
  }

  function playCard(run, uid) {
    const why = whyNot(run, uid);
    if (why) return { ok: false, why };
    const f = run.fight;
    const i = f.hand.findIndex((c) => c.uid === uid);
    const card = f.hand[i];
    const d = def(run, card);
    f.nerve -= d.cost;
    f.hand.splice(i, 1);
    f.discard.push(card);
    run.stats.cardsPlayed++;
    log(run, `You play ${d.name}.`, 'you');
    resolve(run, d);
    if (!isEcho(d)) f.lastPlayed = card.id;
    checkFightOver(run);
    return { ok: true };
  }

  // Carry out a card's effects (used for normal plays and replays).
  function resolve(run, d) {
    const f = run.fight;
    const en = f.enemy;
    for (const e of d.effects) {
      if (en.hp <= 0) break;
      switch (e.do) {
        case 'damage': dealDamage(run, e.amount); break;
        case 'calm':
          f.calm += e.amount;
          log(run, `+${e.amount} Calm (${f.calm} minutes covered this turn).`, 'good');
          break;
        case 'draw': drawCards(run, e.amount); break;
        case 'guilt': run.guilt += e.amount; break; // hidden: no log line
        case 'evidence': {
          const move = enemyDef(run).moves[en.nextMove];
          if (move && move.lie === e.tag && !en.cancelled) {
            en.cancelled = true;
            log(run, `Caught in a lie! His ${move.name} won't hold up.`, 'good');
            dealDamage(run, e.bonus);
          } else if (en.shield > 0 && en.shieldLie === e.tag) {
            en.shield = 0;
            log(run, 'You break his alibi.', 'good');
          }
          break;
        }
        case 'echoNextTurn':
          f.dejaVuArmed = true;
          log(run, 'Deja vu: your last card will happen again next turn.', 'echo');
          break;
        case 'echoNow':
          if (f.lastPlayed) {
            log(run, `Twice-told: ${def(run, f.lastPlayed).name} happens again.`, 'echo');
            resolve(run, def(run, f.lastPlayed));
          } else {
            log(run, 'Nothing to echo.', 'dim');
          }
          break;
      }
    }
  }

  function dealDamage(run, amount) {
    const en = run.fight.enemy;
    const stat = enemyDef(run).stat;
    let left = amount;
    if (en.shield > 0) {
      const blocked = Math.min(en.shield, left);
      en.shield -= blocked;
      left -= blocked;
      log(run, `The alibi soaks up ${blocked}.`, 'bad');
    }
    if (left > 0) {
      en.hp = Math.max(0, en.hp - left);
      log(run, `${left} ${stat} damage (${en.hp}/${en.max}).`, 'hit');
    }
  }

  function checkFightOver(run) {
    const f = run.fight;
    if (f.over || f.enemy.hp > 0) return;
    f.over = true;
    const e = enemyDef(run);
    log(run, f.kind === 'street' ? `${e.name} goes down and stays down.` : `${e.name} cracks.`, 'head');
    run.lastFightWon = e.name;
    nextStep(run);
  }

  function lose(run, reason) {
    run.fight.over = true;
    run.screen = 'lost';
    run.result = reason === 'lawyer'
      ? { reason, title: 'Felix walks.', line: 'His lawyer arrives, and the door closes behind them both.' }
      : { reason, title: 'Dawn breaks.', line: "The sun comes up over the river. The trail's gone cold." };
    log(run, run.result.title, 'head');
  }

  function endTurn(run) {
    if (!fightOn(run)) return;
    const f = run.fight;
    const en = f.enemy;
    const e = enemyDef(run);

    // Deja vu: decide now what to replay next turn.
    if (f.dejaVuArmed) {
      f.dejaVuArmed = false;
      f.pendingEcho = f.lastPlayed;
      if (!f.lastPlayed) log(run, 'Deja vu: nothing to echo.', 'dim');
    }

    // The lawyer gets closer.
    if (en.countdown !== null) {
      en.countdown--;
      if (en.countdown <= 0) return lose(run, 'lawyer');
    }

    // The enemy does what it showed.
    const moveId = en.nextMove;
    const move = e.moves[moveId];
    if (en.cancelled) {
      log(run, `${e.name} tries his ${move.name}, but it falls apart.`, 'good');
    } else {
      log(run, `${e.name}: ${move.name}.${move.says ? ' ' + move.says : ''}`, 'them');
      for (const fx of move.effects) {
        switch (fx.do) {
          case 'loseTime': {
            const saved = Math.min(f.calm, fx.amount);
            f.calm -= saved;
            const lost = fx.amount - saved;
            run.time = Math.max(0, run.time - lost);
            log(run, saved ? `Calm saves ${saved} min. You lose ${lost} min.` : `You lose ${lost} min.`, lost ? 'bad' : 'good');
            break;
          }
          case 'addCard': {
            const c = newCard(run, fx.card);
            run.deck.push(c);
            f.discard.push(c);
            log(run, `A ${def(run, c).name} goes into your discard pile.`, 'bad');
            break;
          }
          case 'grab': f.grabPending = true; break;
          case 'shield':
            en.shield = fx.amount;
            en.shieldLie = move.lie || null;
            log(run, `His alibi will block the next ${fx.amount} damage.`, 'bad');
            break;
          case 'lawyer':
            en.countdown = fx.turns;
            log(run, `The lawyer is on the way: ${fx.turns} turns.`, 'bad');
            break;
        }
      }
      if (move.oncePerFight) en.used[moveId] = true;
    }

    if (run.time <= 0) return lose(run, 'dawn');

    // Whatever's left in your hand is discarded.
    f.discard.push(...f.hand);
    f.hand = [];

    pickNextMove(run);
    startTurn(run);
  }

  // --------------------------------------------------------------- what the UI reads
  function cardView(run, card) {
    const d = def(run, card);
    const f = run.fight;
    const usable = f ? usableHere(run, card) : true;
    return {
      uid: card.uid, id: card.id, name: d.name, type: d.type, cost: d.cost, use: d.use, tag: d.tag || null,
      text: cardText(run.data, card.id),
      junk: d.use === 'none',
      usable,
      locked: !!(f && f.lockedUid === card.uid),
      playable: !!(f && fightOn(run) && !whyNot(run, card.uid)),
      why: f && fightOn(run) ? whyNot(run, card.uid) : null,
    };
  }

  root.NoirRules = {
    newRun, playCard, endTurn, pickReward, skipReward,
    whyNot, cardView, cardText, moveText, checkData, makeRng,
  };
})(typeof window !== 'undefined' ? window : globalThis);
