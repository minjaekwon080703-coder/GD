// Every tunable number for fights in one place. (Night, shop and map numbers join in M3 and M4.)

export const FIGHT = {
  nerve: 3, // Nerve per turn (the test panel can switch it to 4)
  draw: 5, // cards drawn per turn (the test panel can switch it to 6)
  maxNerveCap: 6,
  handLimit: 10,
  turnMinutes: 2, // the clock moves this much every fight turn (was 3; slowed Dec 10, 2026 so nights feel less rushed)
  knockoutAt: 60, // minutes lost in one fight
  knockoutSleep: 60, // street knockout: you wake up this much later (60 since Dec 18, 45 from Dec 17, 30 until round 3, Dec 17: the person asked for a harsher knockout)
  knockoutWound: true, // ... and you carry a Wound card out of it (round 3)
  dazedMult: 1.5, // Dazed / Sweating: takes 50% more damage
  windedMult: 0.75, // Winded / Flustered: 25% fewer minutes, lies block 25% less
  // Harder fights (picked Dec 10, 2026, plan A): every opponent's Grit/Composure and every hit and Stall
  // is scaled by these on top of the numbers in enemies.ts. Tuned with the balance bot (tools/sim).
  gritScale: 1.08, // round 3: slightly weaker, for the harsher knockout (1.15 Dec 13 to 17); street enemies' Grit (1.1 until Dec 13, 2026: the person asked for harder, longer loops)
  composureScale: 1.12, // round 3 (1.2 Dec 13 to 17); suspects' Composure (1.15 until Dec 13, 2026)
  hitScale: 1.1, // round 3 (1.15 Dec 13 to 17); (1.1 until Dec 13, 2026) minutes from hits and Stalls (rounded, so small hits often stay the same)
  loopScale: 0.1, // +10% Grit and Composure each loop after the first
  warnedScale: 0.25, // a warned suspect has +25% Composure
  lateJoinOdds: 20, // DRAFT (invented): weight of an after-1:00 move that "joins the mix"
  counterpunch: 4, // Washed-up boxer: minutes per Strike past your 2nd in a turn
  vigPerTurn: 2, // Collector: his hits grow this much every turn
  phases: true, // Dec 18: bosses (and the suspects for Kessler) turn a second phase at half Grit/Composure
  steadyAt: 40, // Dec 17 combos: a boss who takes this much in one turn steadies (once a fight): half damage for the rest of that turn
  friskBack: 10, // Vice sergeant: hurt him this much in one turn to get your card back
  timedTurns: 5, // timed fights: turns before the target gets away (encounters can set their own)
  bleedMinutes: 2,
  mouthOffMinutes: 2,
  wordSpreadScale: 0.1, // another suspect was warned tonight: +10% Composure
  digNerve: 1, // DRAFT (invented): Nerve to draw one more card, once a turn
  badBlood: 1, coldSweat: 2, // curses: minutes for every card played with Bad blood in hand, and for ending a turn holding a Cold sweat
  regretMinutes: 2, // a Regret costs this each time you draw it
  regretMinutesLate: 3, // from loop 5 (She's waited years)
  guardSermon: 5, // each bodyguard standing adds this to a Sermon's block
  nodMinutes: 6, // Nod to the boys: each bodyguard's hit
  envelopeCash: 20,
  solarizedAfter: 30, // a solarized print is +50% once this many minutes are lost this fight
  solarizedMult: 1.5,
  stanceBonus: 2, // interrogation stances: Lean in = Pressure +2, Stand up = Evidence +2 (DRAFT)
  oldSelfOdds: [4, 12, 25, 40], // DRAFT (invented): % a turn (from turn 2) that his old self cuts in, by Guilt tier
  accusation: 40, // DRAFT (invented): the Accusation's extra hit in the final fight (all three clues in one turn)
  // Ray Doyle (Card pool - Ray Doyle.md, DRAFT):
  clamBlock: 2, // a badge side in an interrogation: the suspect's next lie blocks this much more
  wordComposure: 1, // each Word tonight: +1 Composure at the start of every interrogation
  speedLoader: 2, // Nerve from the speed loader
  handcuffsHeat: 2,
  // Nora Malone (Card pool - Nora Malone.md, DRAFT):
  bayAt: 30, // the bay starts taking a card from her hand each turn at this Undertow
  bayAtChart: 45, // ... with Coyle's tide chart
  funeralPerMark: 2, // Dewey's funeral card: call in at half value (Dewey's dirt is 4)
  rosary: 5, // Undertow the rosary takes off
  candleStub: 2, // Nerve from the candle stub
  envelopeOwed: 2, // Owed marks from the sealed envelope
  hushMoney: 5, // Undertow hush money adds
  overprint: 2, // Undertow an overprinted card adds each play
  spareHim: 5, // Undertow off for a break with Spare him
  absolution: 10, // the Deacon from loop 5: Composure back whenever a bodyguard falls
  // John Doe (Card pool - John Doe.md, DRAFT):
  drunkAt: 5, // the hand reads drunk text from this Drink (3 with Pickled)
  pickledAt: 3,
  drinkMax: 10, // a blackout at this Drink
  drunkDeal: 1.5, drunkTake: 1.5, // Dec 22, his build: while the hand reads drunk, everything he deals and everything he takes is this much, street and table alike
  soberPressure: 2, // a sober John is believed: sober-text Pressure deals this much more (balance bot, Dec 11)
  flaskDrink: 2, // a swig from the flask: +2 Drink, draw 1
  coffeeDrink: 3, // black coffee: -3 Drink
  ryeDrink: 3, // a pint of rye: +3 Drink
  // Harold Pruitt (Card pool - Harold Pruitt.md, DRAFT):
  objectionsSet: 2, // Objections set at once (3 with Counsel's table)
  objectionsTable: 3,
  // Each hero's strength, the other side of their weakness (playtest round 3, DRAFT numbers)
  rayStreet: 0, // Ray: his street-side Strikes deal this much more in street fights (2 until Dec 22, when Chain by changing sides took its place)
  owedWorth: 3, // Dec 22, Nora's build: an Owed mark is worth this much of the health they have left; when the marks cover it, they fold (0 = off)
  chainSwitch: true as boolean, // Dec 22, Ray's build: Chain grows by changing sides (off: by Strikes, as before)
  chainPer: 3 as number, // ... every this much Chain is 1 more damage on each hit
  flash: 3, // ... and a side that doesn't work here prevents (street) or deals (table) this much
  highTideHp: 1.8, highTideNerve: 2, // High tide (Nora, once a run): a man this much tougher, ten cards a turn, this much more Nerve
  lessonHit: 9, // His father's lesson (Ray, once a run): minutes for a side played twice or a turn without a switch
  hearingTurns: 8, // Dec 22, The hearing (Pruitt, once a run): damage does nothing, last this many turns
  lostNightHp: 0.55, // Dec 22, The lost night (John, once a run): the share of his health the man still has ...
  lostNightEdge: 3, // ... and how much harder each of his hits lands
  calmKept: 0.5, // Pruitt (Dec 22, his build): the share of the Calm he didn't use that is still there next turn (all of it with Continuance)
  pruittTimed: 2, // ... and since he wins slowly, a man against the clock gives him this many turns more
  tableLines: 1.5, // Pruitt: his line cards deal this much across the table
  noraPrice: 0.75, // Nora: stop prices (she knows what everything is worth), rounded down, never under $1
  streetLines: 1, // Pruitt's line cards at full strength in the street too (was 2/3; his protection is what makes him slow now, Dec 22)
  blackjackTurns: 3, // Coyle's blackjack: street lines hit harder for this many turns ...
  blackjackLines: 1.5, // ... this much
  aspirinBottle: 2, // Nerve from the aspirin bottle
  deaconsEnvelope: 5, // Deacon column the Deacon's envelope adds
  slipHeat: 1, // Slip out the back
} as const;

/** Round the way the game always rounds: halves go down, in the player's favour for costs. */
export const scale = (n: number, mult: number): number => Math.floor(n * mult + 1e-9);
/** Grit and Composure growth rounds to the nearest whole number. */
export const grow = (n: number, mult: number): number => Math.round(n * mult);
