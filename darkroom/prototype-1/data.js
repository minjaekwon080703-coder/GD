// ============================================================================
//  DARKROOM — PROTOTYPE 1 — EVERY CARD, ENEMY AND NUMBER
// ============================================================================
//  This is the only file you need to edit to tune the game.
//  Change a number, save, reload index.html. The text printed on cards and on
//  the opponent's move slip is written from these numbers, so it always matches.
//
//  Editing safely:
//   - Keep the commas at the ends of lines and the quote marks around words.
//   - Lines starting with // are notes; the game ignores them.
//   - After an edit, run "node tests/run.js" (or just reload the page): a typo
//     shows up as a red box that says where to look.
// ============================================================================

var DARKROOM_DATA = {

  // ------------------------------------------------------------ core numbers
  rules: {
    nervePerTurn: 4,          // Nerve you get each turn
    nerveOptions: [4],        // choices on the test panel (two or more numbers bring the switch back)
    cardsDrawn: 5,            // cards drawn at the start of each turn
    drawOptions: [5],         // choices on the test panel (two or more numbers bring the switch back)
    handLimit: 10,            // cards drawn past this are skipped
    knockoutMinutes: 60,      // minutes lost in ONE fight that knock you out
    minutesPerTurn: 3,        // the night clock moves this much at the end of every turn
    startHour: 23,            // the night clock starts at 11:00 pm ...
    startMinute: 0,           // ... (24-hour clock: 23 = 11 pm)
    streetKnockoutJump: 30,   // knocked out in a street fight: you wake up this much later
    lighterUsesPerFight: 1,   // the lighter (starting keepsake): burns this many cards per fight
  },

  // The order of the run. An entry is an enemy id (see "enemies") or the word
  // "reward". A reward is only given if the fight just before it was won.
  sequence: ['dock_thug', 'reward', 'felix_moreau'],

  // ------------------------------------------------------------ starting deck
  // [card id, copies]
  startingDeck: [
    ['jab', 4],
    ['lean_in', 2],
    ['keep_cool', 3],
    ['matchbook', 1],
    ['deja_vu', 1],
    ['lean_on_him', 1],
  ],

  // ------------------------------------------------------------ reward rules
  reward: {
    // One entry per offer. 'street' = a card that works in street fights
    // (Street or Both). 'any' = anything in the slice.
    offers: ['street', 'street', 'any'],
    // The paper is rolled first, with these odds (they don't have to add up to 100).
    paperOdds: { newsprint: 50, casefile: 40, photo: 10 },
    // The cards a reward can offer.
    slice: [
      'uppercut', 'one_two', 'follow_through', 'pay_in_blood', 'cheap_shot',
      'guard_up', 'haymaker', 'brace', 'twice_told', 'get_mean',
      'old_photo', 'cold_stare', 'press_pass',
    ],
  },

  paperNames: { newsprint: 'Newsprint', casefile: 'Case-file', photo: 'Photo' },

  // ------------------------------------------------------------ cards
  //  name      the card's name
  //  paper     'newsprint' (common), 'casefile' (uncommon) or 'photo' (rare)
  //  type      Strike / Pressure / Calm / Evidence / Echo / Dirty / Habit / Wound
  //  cost      Nerve to play
  //  worksIn   'street', 'interrogation', 'both', or 'none' (can never be played)
  //  tag       clue tag on Evidence cards ('Means')
  //  keywords  any of: 'burn' (gone until the fight ends once played)
  //                    'hold' (stays in your hand at the end of the turn)
  //            Habit cards stay in play for the rest of the fight on their own.
  //  costLessPerStrike   the cost drops by this for each Strike played this turn
  //  effects   what happens, in order:
  //     { do: 'damage', amount: 6 }             one hit (Grit or Composure)
  //     { do: 'damage', amount: 4, times: 2 }   several hits
  //     { do: 'calm', amount: 6 }               prevent that many minutes this turn
  //     { do: 'draw', amount: 1 }               draw cards
  //     { do: 'loseMinutes', amount: 6 }        your own cost (Calm can't stop it)
  //     { do: 'guilt', amount: 1 }              hidden Guilt (never printed on the card)
  //     { do: 'edge', amount: 2 }               +1 damage per point on every hit, this fight
  //     { do: 'evidence', tag: 'Means', bonus: 8 }
  //          cancels a shown lie with that tag (+bonus damage), or tears down a
  //          told one (+half the bonus, rounded down). Put it BEFORE the damage.
  //     { do: 'echoSelf' }                      this card echoes next turn
  //     { do: 'echoLastOther' }                 next turn, echo the last other card played this turn
  //     { do: 'replayLast' }                    replay the last card played this turn, now
  //     { do: 'whenStrike', calm: 2 }           (Habit) whenever you play a Strike, prevent 2 minutes
  //     { do: 'peek', moves: 2 }                see the opponent's next moves after the shown one
  cards: {
    // ---- starting deck ----
    jab:            { name: 'Jab',         paper: 'newsprint', type: 'Strike',   cost: 1, worksIn: 'street',
                      effects: [{ do: 'damage', amount: 6 }] },
    lean_in:        { name: 'Lean in',     paper: 'newsprint', type: 'Pressure', cost: 1, worksIn: 'interrogation',
                      effects: [{ do: 'damage', amount: 6 }] },
    keep_cool:      { name: 'Keep cool',   paper: 'newsprint', type: 'Calm',     cost: 1, worksIn: 'both',
                      effects: [{ do: 'calm', amount: 6 }] },
    matchbook:      { name: 'Matchbook',   paper: 'newsprint', type: 'Evidence', cost: 1, worksIn: 'interrogation', tag: 'Means',
                      effects: [{ do: 'evidence', tag: 'Means', bonus: 8 }, { do: 'damage', amount: 4 }] },
    deja_vu:        { name: 'Déjà vu',     paper: 'newsprint', type: 'Echo',     cost: 1, worksIn: 'both',
                      effects: [{ do: 'echoLastOther' }] },
    lean_on_him:    { name: 'Lean on him', paper: 'newsprint', type: 'Dirty',    cost: 0, worksIn: 'both',
                      effects: [{ do: 'damage', amount: 10 }, { do: 'guilt', amount: 1 }] },

    // ---- reward slice: street ----
    uppercut:       { name: 'Uppercut',       paper: 'newsprint', type: 'Strike', cost: 2, worksIn: 'street', family: 'Plain',
                      effects: [{ do: 'damage', amount: 14 }] },
    one_two:        { name: 'One two',        paper: 'newsprint', type: 'Strike', cost: 1, worksIn: 'street', family: 'One-two',
                      effects: [{ do: 'damage', amount: 4, times: 2 }] },
    follow_through: { name: 'Follow through', paper: 'newsprint', type: 'Strike', cost: 1, worksIn: 'street', family: 'Echoes',
                      effects: [{ do: 'damage', amount: 5 }, { do: 'echoSelf' }] },
    pay_in_blood:   { name: 'Pay in blood',   paper: 'newsprint', type: 'Strike', cost: 0, worksIn: 'street', family: 'Against the clock',
                      effects: [{ do: 'loseMinutes', amount: 6 }, { do: 'damage', amount: 12 }] },
    cheap_shot:     { name: 'Cheap shot',     paper: 'newsprint', type: 'Dirty',  cost: 0, worksIn: 'street', family: 'Dirty work',
                      effects: [{ do: 'damage', amount: 6 }, { do: 'draw', amount: 1 }, { do: 'guilt', amount: 1 }] },
    guard_up:       { name: 'Guard up',       paper: 'casefile',  type: 'Habit',  cost: 1, worksIn: 'street', family: 'One-two',
                      effects: [{ do: 'whenStrike', calm: 2 }] },
    haymaker:       { name: 'Haymaker',       paper: 'photo',     type: 'Strike', cost: 3, worksIn: 'street', family: 'One-two',
                      costLessPerStrike: 1,
                      effects: [{ do: 'damage', amount: 30 }] },

    // ---- reward slice: both ----
    brace:          { name: 'Brace',      paper: 'newsprint', type: 'Calm',  cost: 1, worksIn: 'both', family: 'Plain',
                      effects: [{ do: 'calm', amount: 10 }] },
    twice_told:     { name: 'Twice told', paper: 'casefile',  type: 'Echo',  cost: 0, worksIn: 'both', family: 'Echoes',
                      keywords: ['burn'],
                      effects: [{ do: 'replayLast' }] },
    get_mean:       { name: 'Get mean',   paper: 'casefile',  type: 'Habit', cost: 1, worksIn: 'both', family: 'Plain',
                      effects: [{ do: 'edge', amount: 2 }] },

    // ---- reward slice: interrogation ----
    old_photo:      { name: 'Old photo',  paper: 'newsprint', type: 'Evidence', cost: 1, worksIn: 'interrogation', tag: 'Means', family: 'Contradictions',
                      effects: [{ do: 'evidence', tag: 'Means', bonus: 10 }, { do: 'damage', amount: 6 }] },
    cold_stare:     { name: 'Cold stare', paper: 'newsprint', type: 'Pressure', cost: 1, worksIn: 'interrogation', family: 'Plain',
                      effects: [{ do: 'damage', amount: 4 }, { do: 'draw', amount: 1 }] },
    press_pass:     { name: 'Press pass', paper: 'casefile',  type: 'Pressure', cost: 1, worksIn: 'interrogation', family: 'Contradictions',
                      effects: [{ do: 'damage', amount: 4 }, { do: 'peek', moves: 2 }] },

    // ---- junk ----
    wound:          { name: 'Wound', paper: 'newsprint', type: 'Wound', cost: 0, worksIn: 'none', effects: [] },
  },

  // ------------------------------------------------------------ enemies
  //  kind       'street' (you hit Grit) or 'interrogation' (you hit Composure)
  //  place      the name shown top right
  //  health     starting Grit or Composure
  //  crackAt    (interrogation) lies caught that break him on the spot; leave out for none
  //  moves      picked at random by "odds" (weights; they don't have to add up to 100).
  //             The same move is never shown three turns running.
  //             once: true        he does it only once per fight
  //             lie: 'Means'      the move is a lie with that clue tag
  //             stall: true       shown as a Stall
  //   Move effects:
  //     { do: 'minutes', amount: 6 }     you lose minutes (Calm prevents them)
  //     { do: 'wound' }                  a Wound goes into your discard pile, for the rest of the run
  //     { do: 'grab' }                   one random playable card in your next hand is locked
  //     { do: 'block', amount: 4 }       (lies) once told, blocks the next 4 damage
  //     { do: 'lawyer', turns: 5 }       he walks out in 5 turns unless you break him first
  enemies: {
    dock_thug: {
      name: 'Dock thug', kind: 'street', place: 'The waterfront', health: 40,
      moves: {
        swing:       { name: 'Swing',       odds: 50, effects: [{ do: 'minutes', amount: 6 }] },
        heavy_swing: { name: 'Heavy swing', odds: 20, effects: [{ do: 'minutes', amount: 11 }, { do: 'wound' }] },
        grab:        { name: 'Grab',        odds: 30, effects: [{ do: 'grab' }] },
      },
    },

    felix_moreau: {
      name: 'Felix Moreau', kind: 'interrogation', place: 'The photo studio', health: 36,
      crackAt: 3,
      moves: {
        small_lie:  { name: 'Small lie',           odds: 45, lie: 'Means', effects: [{ do: 'block', amount: 4 }] },
        fake_alibi: { name: 'Fake alibi',          odds: 20, lie: 'Means', effects: [{ do: 'block', amount: 8 }] },
        fuss:       { name: 'Fuss with the trays', odds: 20, stall: true,  effects: [{ do: 'minutes', amount: 6 }] },
        lawyer:     { name: 'Ask for a lawyer',    odds: 15, once: true,   effects: [{ do: 'lawyer', turns: 5 }] },
      },
    },
  },
};

// Lets Node load this file too (for the tests). Browsers ignore this line.
if (typeof module !== 'undefined' && module.exports) module.exports = DARKROOM_DATA;
