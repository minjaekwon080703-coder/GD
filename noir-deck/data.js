// ============================================================================
//  NOIR DECK — PROTOTYPE 1 — ALL GAME CONTENT AND NUMBERS
// ============================================================================
//  This is the only file you need to touch to tweak the game.
//  Change a number, save, reload the page. Card text on screen is written
//  automatically from the numbers below, so it always matches.
//
//  A few rules for editing safely:
//   - Keep the commas at the end of lines and the quote marks around words.
//   - Lines starting with // are notes for you; the game ignores them.
//   - If the page shows a red error box after an edit, the box says what's wrong.
// ============================================================================

window.NOIR_DATA = {

  // ---------------------------------------------------------------- the run
  run: {
    startMinutes: 90,   // your "health": minutes until dawn
    nervePerTurn: 3,    // your "energy" each turn
    handSize: 5,        // cards drawn at the start of each turn
    rewardChoices: 3,   // how many cards the reward screen offers
  },

  // The order of the run. Each entry is an enemy id (from "enemies" below)
  // or the word "reward" for the pick-a-card screen.
  sequence: ['dock_thug', 'reward', 'felix_moreau'],

  // Your 12 starting cards: [card id, how many copies]
  startingDeck: [
    ['jab', 3],
    ['lean_in', 3],
    ['keep_cool', 3],
    ['matchbook', 1],
    ['deja_vu', 1],
    ['lean_on_him', 1],
  ],

  // The reward screen picks "rewardChoices" different cards from this list.
  rewardPool: ['uppercut', 'old_photo', 'cold_stare', 'brace', 'twice_told'],

  // ---------------------------------------------------------------- cards
  //  name     what the card is called
  //  type     Strike / Pressure / Calm / Evidence / Echo / Dirty / Junk
  //  cost     Nerve it costs to play
  //  use      'street'        = only in street fights
  //           'interrogation' = only in interrogations
  //           'both'          = anywhere
  //           'none'          = can never be played (junk)
  //  tag      optional, shown on the card (e.g. 'Means' on Evidence)
  //  effects  what happens when played, in order. The kinds of effect:
  //     { do: 'damage', amount: 6 }          hurt the enemy (Grit or Composure)
  //     { do: 'calm', amount: 6 }            prevent that many minutes this turn
  //     { do: 'draw', amount: 1 }            draw cards
  //     { do: 'guilt', amount: 1 }           add HIDDEN guilt (never shown to players)
  //     { do: 'evidence', tag: 'Means', bonus: 8 }
  //          if the suspect's shown move is a lie with that tag: cancel it and
  //          deal "bonus" extra damage. If he already has an alibi of that tag
  //          up, break it (no bonus).
  //     { do: 'echoNextTurn' }               at the start of next turn, replay the
  //                                          last non-Echo card you played (free)
  //     { do: 'echoNow' }                    replay the last non-Echo card you played (free)
  cards: {
    // --- starting deck ---
    jab:         { name: 'Jab',         type: 'Strike',   cost: 1, use: 'street',
                   effects: [{ do: 'damage', amount: 6 }] },
    lean_in:     { name: 'Lean in',     type: 'Pressure', cost: 1, use: 'interrogation',
                   effects: [{ do: 'damage', amount: 6 }] },
    keep_cool:   { name: 'Keep cool',   type: 'Calm',     cost: 1, use: 'both',
                   effects: [{ do: 'calm', amount: 6 }] },
    matchbook:   { name: 'Matchbook',   type: 'Evidence', cost: 1, use: 'interrogation', tag: 'Means',
                   effects: [{ do: 'evidence', tag: 'Means', bonus: 8 }, { do: 'damage', amount: 4 }] },
    deja_vu:     { name: 'Deja vu',     type: 'Echo',     cost: 1, use: 'both',
                   effects: [{ do: 'echoNextTurn' }] },
    lean_on_him: { name: 'Lean on him', type: 'Dirty',    cost: 0, use: 'both',
                   effects: [{ do: 'damage', amount: 10 }, { do: 'guilt', amount: 1 }] },

    // --- rewards ---
    uppercut:    { name: 'Uppercut',    type: 'Strike',   cost: 2, use: 'street',
                   effects: [{ do: 'damage', amount: 14 }] },
    old_photo:   { name: 'Old photo',   type: 'Evidence', cost: 1, use: 'interrogation', tag: 'Means',
                   effects: [{ do: 'evidence', tag: 'Means', bonus: 10 }, { do: 'damage', amount: 6 }] },
    cold_stare:  { name: 'Cold stare',  type: 'Pressure', cost: 1, use: 'interrogation',
                   effects: [{ do: 'damage', amount: 4 }, { do: 'draw', amount: 1 }] },
    brace:       { name: 'Brace',       type: 'Calm',     cost: 1, use: 'both',
                   effects: [{ do: 'calm', amount: 10 }] },
    twice_told:  { name: 'Twice-told',  type: 'Echo',     cost: 0, use: 'both',
                   effects: [{ do: 'echoNow' }] },

    // --- junk (added by enemies) ---
    wound:       { name: 'Wound',       type: 'Junk',     cost: 0, use: 'none', effects: [] },
    doubt:       { name: 'Doubt',       type: 'Junk',     cost: 0, use: 'none', effects: [] },
  },

  // ---------------------------------------------------------------- enemies
  //  kind     'street' or 'interrogation' (decides which cards work)
  //  stat     what you're wearing down: 'Grit' or 'Composure'
  //  max      starting amount of that stat
  //  moves    picked at random, shown one turn ahead. Never the same move twice
  //           in a row. "chance" is a weight: 2 makes a move twice as likely as 1.
  //           "oncePerFight: true" means he only does it once.
  //           "lie: 'Means'" marks a move that a Means Evidence card can catch.
  //           "says" is an optional line shown in the log.
  //   Move effects:
  //     { do: 'loseTime', amount: 8 }        you lose minutes (Calm prevents them)
  //     { do: 'addCard', card: 'wound' }     puts a card in your discard pile, for the rest of the run
  //     { do: 'grab' }                       one random playable card in your next hand is locked
  //     { do: 'shield', amount: 10 }         blocks the next 10 damage, until used up
  //     { do: 'lawyer', turns: 4 }           countdown; when it ends, you lose
  enemies: {
    dock_thug: {
      name: 'Dock Thug', kind: 'street', stat: 'Grit', max: 40,
      moves: {
        swing:       { name: 'Swing',       chance: 1, says: 'He throws a wide right.',
                       effects: [{ do: 'loseTime', amount: 8 }] },
        heavy_swing: { name: 'Heavy swing', chance: 1, says: 'He winds up with everything he has.',
                       effects: [{ do: 'loseTime', amount: 14 }, { do: 'addCard', card: 'wound' }] },
        grab:        { name: 'Grab',        chance: 1, says: 'He gets a fistful of your coat.',
                       effects: [{ do: 'grab' }] },
      },
    },

    felix_moreau: {
      name: 'Felix Moreau', kind: 'interrogation', stat: 'Composure', max: 45,
      moves: {
        fake_alibi:  { name: 'Fake alibi',  chance: 1, lie: 'Means', says: '"I was at the Blue Lantern all night. Ask anyone."',
                       effects: [{ do: 'shield', amount: 10 }] },
        stall:       { name: 'Stall',       chance: 1, says: 'He lights a cigarette. Slowly.',
                       effects: [{ do: 'loseTime', amount: 10 }] },
        push_back:   { name: 'Push back',   chance: 1, says: '"You\'ve got nothing, and you know it."',
                       effects: [{ do: 'addCard', card: 'doubt' }] },
        lawyer:      { name: 'Ask for a lawyer', chance: 1, oncePerFight: true, says: '"I want my lawyer."',
                       effects: [{ do: 'lawyer', turns: 4 }] },
      },
    },
  },
};
