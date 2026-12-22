// The numbers behind the Dec 22 street enemies ("more enemies"; the person: a small pool would make fights repetitive).
// Each one asks a question the older crews don't, and has one trick that fits in a sentence. Moves are in enemies.ts.
export const FACES = {
  on: true as boolean, // the new faces and pairs turn up (tests of the older rules switch it off; the no-repeat rule stays)
  doorCap: 8, // the doorman: the most one hit can take off him
  sleepGuard: 6, sleepTurns: 3, // the night watchman: Guard while he snores, and how many turns he sleeps
  dogEdge: 3, // the dog man, once his dog is down
  purse: 12, spillEvery: 8, spillCash: 3, // the bagman: cash in the bag, and how much each so much damage knocks loose
  stickMinutes: 10, // the powder man: a Lit stick still in your hand at the end of the turn (Calm covers it)
  sermonEdge: 2, cleanGuilt: 5, // the street preacher: Edge for each Dirty card; Guilt off if you never play one
  framedMult: 1.5, // the man off Lark's list: what a Dirty card does to him
  // John's own (Dec 22): Drink they pour away or buy him; what a thrown bottle does, and the Drink if he keeps it
  pourOut: 2, buysRound: 2, bottleHit: 10, bottleDrink: 3, bountyHeat: 1,
  // Pruitt's own: the share of the saved Calm the heckler eats; what a stopped swing costs the windmill;
  // minutes for each Papers still held; how many turns the old client keeps it up
  heckle: 0.5, swingCost: 2, papersMinutes: 3, clientTurns: 7,
  // % of John's and Pruitt's street rolls (from loop 2) that meet one of their own: about one a night
  ownShare: 22,
  // who is out there: % of street rolls that meet a new face, by loop (index = loop, the last one holds), and the pairs' share
  share: [0, 0, 25, 32, 38, 42], pairShare: 12, pairsFrom: 2, dec13Share: 12,
  noRepeat: 3, // the last three street fights can't come up again
  listOdds: 0.2, listFrom: 3, // the man off Lark's list: once a case
};
