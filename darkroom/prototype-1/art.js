// ============================================================================
//  DARKROOM — PROTOTYPE 1 — WHICH PICTURE GOES WHERE
// ============================================================================
//  This file only says which art each card and opponent uses. No rules here.
//  Every picture lives in the art/ folder.
//
//  To give a card its own picture: put the image in art/cards/, then change the
//  card's line below and delete "standIn: true".
// ============================================================================

var DARKROOM_ART = {

  // ------------------------------------------------------------ cards
  //  photo    the picture in the card's photo window (a file in art/)
  //  at       which part of the picture shows ('50% 30%' = centre, a bit above the middle)
  //  cut      a cut-out pasted on top: 'fist' or 'point'
  //  cutTurn  degrees to turn the cut-out      cutSize  1 = normal size
  //  twice    paste the cut-out twice
  //  negative print the photo as a negative (Echo cards)
  //  standIn  true = a borrowed picture until the card gets its own
  cards: {
    // ---- pictures taken from the fight mockups and the card template ----
    jab:            { photo: 'cards/photo-alley.webp', at: '50% 30%', cut: 'fist', cutTurn: -100 },
    lean_in:        { photo: 'back/studio-wall.webp', at: '62% 40%', cut: 'point', cutTurn: -122 },
    keep_cool:      { photo: 'cards/photo-lighter.webp' },
    matchbook:      { photo: 'cards/photo-matchbook.webp' },
    lean_on_him:    { photo: 'cards/photo-rain-wall.webp', cut: 'fist', cutTurn: -100 },
    old_photo:      { photo: 'cards/photo-old-photo.webp' },

    // ---- stand-ins: borrowed from other cards on the template ----
    deja_vu:        { photo: 'cards/photo-two-men.webp', at: '50% 45%', negative: true, standIn: true },
    uppercut:       { photo: 'cards/photo-pier.webp', cut: 'fist', cutTurn: -20, standIn: true },
    one_two:        { photo: 'cards/photo-alley.webp', at: '50% 30%', cut: 'fist', cutTurn: -100, twice: true, standIn: true },
    follow_through: { photo: 'cards/photo-runner.webp', standIn: true },
    pay_in_blood:   { photo: 'cards/photo-clock.webp', cut: 'fist', cutTurn: -100, cutSize: 0.8, standIn: true },
    cheap_shot:     { photo: 'cards/photo-turned-away.webp', standIn: true },
    guard_up:       { photo: 'cards/photo-pier.webp', cut: 'fist', cutTurn: 0, twice: true, standIn: true },
    haymaker:       { photo: 'cards/photo-alley.webp', at: '50% 30%', cut: 'fist', cutTurn: -100, cutSize: 1.45, standIn: true },
    brace:          { photo: 'cards/photo-clock.webp', standIn: true },
    twice_told:     { photo: 'cards/photo-bulb-sharp.webp', negative: true, standIn: true },
    get_mean:       { photo: 'cards/photo-chair.webp', standIn: true },
    cold_stare:     { photo: 'cards/photo-bulb.webp', standIn: true },
    press_pass:     { photo: 'cards/photo-bulkhead.webp', standIn: true },
  },

  // The three papers (how rare a card is).
  papers: {
    newsprint: 'cards/paper-newsprint.webp',
    casefile:  'cards/paper-casefile.webp',
    photo:     'cards/paper-photo.webp',
  },
  cuts: {
    fist:  { file: 'cards/cut-fist.webp', w: 58, h: 97 },
    point: { file: 'cards/cut-pointing-hand.webp', w: 46, h: 104, shift: '-40%, -44%' },
  },
  dirtyStain: 'cards/dirty-low.webp',

  // ------------------------------------------------------------ Kessler
  // Which puppet move he makes for each type of card.
  //   move  the name of the move in puppets.css      ms    how long it runs
  //   land  how many ms in the blow lands (when the damage stamp appears)
  kessler: {
    Strike:   { move: 'jab',    ms: 810,  land: 300 },
    Dirty:    { move: 'leanon', ms: 1560, land: 520 },
    Pressure: { move: 'lean',   ms: 2060, land: 700 },
    Evidence: { move: 'match',  ms: 1960, land: 900 },
    Calm:     { move: 'keep',   ms: 2460, land: 700 },
    Habit:    { move: 'keep',   ms: 2460, land: 700 },
    Echo:     { move: '',       ms: 500,  land: 200 },
    hurt:     { move: 'hit',    ms: 960 },
  },

  // ------------------------------------------------------------ opponents
  //  set      which backdrop and puppet in set.js
  //  moves    his puppet move for each move in data.js (land = when it reaches you)
  //  hurt     his flinch when you hit him        caught  when a lie is caught
  //  slip, name, strip, notes, stamp, bubble: where those scraps sit on the 1280 x 720 screen
  //  time, lost: where the clock's two scraps sit (the time, and the minutes lost this fight)
  enemies: {
    dock_thug: {
      set: 'dock_thug', stat: 'GRIT',
      moves: {
        swing:       { move: 'o-swing', ms: 1160, land: 520 },
        heavy_swing: { move: 'o-swing', ms: 1160, land: 520 },
        grab:        { move: 'o-grab',  ms: 1460, land: 700 },
      },
      hurt: { move: 'o-hit', ms: 960 },
      caught: { move: 'o-hit', ms: 960 },
      slip: [888, 44], name: [1090, 150, 150], strip: [1094, 202], notes: [1096, 236], stamp: [952, 212], bubble: [660, 150],
      time: [580, 144], lost: [584, 184],
    },
    felix_moreau: {
      set: 'felix_moreau', stat: 'COMPOSURE',
      moves: {
        small_lie:  { move: 'o-lie',   ms: 1860, land: 900 },
        fake_alibi: { move: 'o-lie',   ms: 1860, land: 900 },
        fuss:       { move: 'o-stall', ms: 2260, land: 1100 },
        lawyer:     { move: 'o-stall', ms: 2260, land: 900 },
      },
      hurt: { move: 'o-crack', ms: 1160 },
      caught: { move: 'o-crack', ms: 1160 },
      slip: [892, 48], name: [1080, 210, 190], strip: [1084, 262], notes: [1086, 296], stamp: [930, 200], bubble: [660, 150],
      time: [726, 20], lost: [724, 110],   // beside the clock, so his lies never cover them
    },
  },
};
