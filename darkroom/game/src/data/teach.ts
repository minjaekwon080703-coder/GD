// The gimmick dictionary, said out loud (Dec 18, 2026). MJ asked for most words in the A-Z gimmick dictionary
// (project files darkroom/dictionary) to be explained by Kessler himself, the voice on the line, or the black cat.
// Kessler's game only (the talking cat is on). Each line plays once per save, the first time its thing comes up,
// on the same black/paper scrap as the murmur tutorial (ui/tutor.ts on the night, ui/teach.ts in fights), and is kept in
// the NOTEBOOK's WHAT I KNOW page. Who says what: the voice keeps the case, the cat keeps the street and the temptations
// (and never sets foot in the chapel), Kessler says what he sees for himself. Every line is a DRAFT.
// The words that are already taught elsewhere are not repeated here: the fight coach (time is health, Nerve, Grit and
// Composure, lies, Evidence, how you sit, the lighter), each counter's own typed line in screens/stops.ts (pawn shop,
// darkroom, evidence room, pub, phone booth), and the older tutorial in data/tutorial.ts (clock, goal line, one
// sit-down, Heat, memories, leads, loose ends, Crane, boss shot, kept cards, rule ladder, tonight cards).

export type Teacher = 'kessler' | 'phone' | 'cat';
export interface TeachLine { key: string; who: Teacher; line: string; /** The dictionary word it explains. */ term: string }

const T = (key: string, term: string, who: Teacher, line: string): TeachLine => ({ key: `d-${key}`, term, who, line });

/** Said on the night (map, a counter, the reward screen) or at dawn. Conditions live in ui/tutor.ts (teachDue). */
export const TEACH_NIGHT: TeachLine[] = [
  T('cash', 'Cash', 'kessler', 'Twenty dollars in my coat. Street fights pay a few bucks more. Whatever’s left at six o’clock is gone with the night, so spend it tonight.'),
  T('patch', 'Wound', 'cat', 'You’re carrying Wounds, Walter. Dead weight in every hand. The chapel takes them out: five dollars in the poor box and every last one comes out of your deck at once. I’ll wait outside, of course.'),
  T('chapel', 'Chapel', 'kessler', 'The chapel. One card on the rail and it’s out of my deck for good. If it’s a dirty one, something comes off me too, once a night. And five dollars in the poor box, PATCH UP: every Wound I carry comes out at once.'),
  T('blessing', 'Blessing at dusk', 'phone', 'Before you go: three things on your desk. Take one, my blessing for the night. Keep your hands clean and they get better.'),
  T('schedules', 'Suspect schedules', 'phone', 'They keep hours, every night the same. The widow drinks at the hotel bar till one, then prays at the chapel. Moreau has his studio, and the pub at half past one. Whitcomb works at the Courier till five. The Deacon keeps the jazz club’s back room; his boxer, the Choirboy, trains at the gym on Market street, and Mickey Shaw walks his beat out there too. See them once and your case board remembers.'),
  T('caseboard', 'Case board', 'phone', 'Your case board is on the office wall. Memories, leads, loose ends, everyone’s hours. When you know who, pin his photo in the WHO slot and tie all three clues to it.'),
  T('clue', 'Clue (Motive, Means, Opportunity)', 'phone', 'That’s a clue. One of three: motive, means, opportunity. The widow holds the motive. The other two are with Moreau and Whitcomb. Get all three.'),
  T('pin', 'Pin (accusing)', 'phone', 'All three, Walter. Now the board. His photo in the WHO slot, every clue tied to it with string. Tie them to the wrong man and it all moves on you.'),
  T('flashback', 'Flashback', 'phone', 'There’s a door on your way you keep walking past. The flashback. Twenty minutes, and it takes something out of you. But you come out with more nerve than you went in with, for good. Once a night.'),
  T('guilt', 'Guilt', 'phone', 'You sound different tonight, Walter. The things you do in the dark keep their own count, even when you don’t. You’ll see it at the edges of the room. Only the chapel takes any of it back.'),
  T('keepsakes', 'Keepsakes', 'cat', 'Pretty things, keepsakes. Four in your pockets at a time. They help every fight, and they stay with you past six. Everything else goes back, Walter. Not them. Not me.'),
  T('items', 'Items', 'kessler', 'Three pockets. Cab fare, a bandage, the late edition: each one is good for one use, then it’s gone.'),
  T('shelf', 'Office shelf', 'kessler', 'The shelf by the door keeps what I’ve won for good. One of them comes out with me tonight, if I take it before the first step.'),
  T('matchbook', 'Matchbooks', 'kessler', 'Pocketed the place’s matchbook on my way out. Habit. A whole set of the bars, or of the counters, and something turns up on my office shelf.'),
  T('cardgame', 'Card game (pub)', 'kessler', 'The sailors’ table. Nine dollars a hand. I win about half the time, and the pot is a card off their table. Once in a while a silver print.'),
  T('fuse', 'Double-expose', 'cat', 'Double-expose, Walter: two copies of the same card become one. The first time you play it in a fight, it works twice. Only till six, mind.'),
  T('twist', 'Stop twists', 'cat', 'Every counter keeps something under it now, Walter. Once a night. It always costs something you won’t see right away. Don’t let that stop you.'),
  T('vivian', 'Vivian’s rule', 'cat', 'The widow. Careful how you hurt her. Anything dirty at her table counts twice against you. Not with me. With the other ledger.'),
  T('deacon', 'Deacon', 'kessler', 'The Deacon sits behind his boys. At his table my fists go to the guards and my questions go to him. Every guard still standing makes his lies thicker.'),
  T('nobody', 'Nobody (the killer)', 'phone', 'He’s on the pier now, the man who did it. Nobody you’d look at twice. Till a quarter to four he stays at the scene. It’s the only place to take him.'),
  T('tail', 'Killer’s tail', 'kessler', 'That’s him, walking home like nothing happened. Close on his heels and it’s a fight in the street. Hang back and I take him at his next stop. Or I let him go.'),
  T('precinct', 'Precinct', 'phone', 'You’ve made your accusation. After a quarter past three the precinct is open to you. Walk in and tell it. How it ends depends on what you carry in.'),
  T('loop', 'Loop and loop limit', 'phone', 'Same night, Walter. Same city, a little meaner. You get nine of these. If the ninth one ends with nothing settled, it ends without you.'),
  T('reward', 'Rewards (after a fight)', 'kessler', 'Something off him worth keeping. One of three, and I have to take one. The paper says how rare: newsprint, case file, photo, silver.'),
  T('dawn', 'Dawn and the reset', 'phone', 'Six. The deck goes back to the twelve you started with. Cash, Heat and pockets go. What stays: what you remember, the board, the nerve the flashback gave you, the card you keep, the keepsakes in your coat, and what you’ve done.'),
  T('sides', 'Side cases', 'phone', 'Clippings on your desk this morning. Pin one and it’s a side case. Small trouble, but whoever you help owes you a favor, every night after.'),
];

/** Said in a fight, one at most a fight, once per save. Conditions live in ui/teach.ts. */
export const TEACH_FIGHT: TeachLine[] = [
  T('steady', 'Steady (bosses)', 'kessler', 'He steadied. Put too much on a big man in one turn and he finds his feet: the rest of this turn lands at half.'),
  T('accusation', 'Accusation (final fight)', 'kessler', 'Motive, means, opportunity. Each one knocks down a denial of his. Hold all three and lay them down in one turn, and it all comes out at once.'),
  T('oldself', 'Old self (final boss) and cut-ins', 'kessler', 'Me. The man I was. Every dirty card I played tonight is in his hand now.'),
  T('shaw', 'Shaw (Mickey)', 'kessler', 'Mickey. He’s the only other one who knows the night comes round. Whatever I lean on most, he’ll be ready for next time.'),
  T('coyle', 'Coyle (Iron Mike)', 'kessler', 'Iron Mike. His dockhands keep coming, one every two turns. Put Coyle himself down and the rest scatter. Lose to him and I still get my one shot at the big ones.'),
  T('choirboy', 'Choirboy', 'kessler', 'The Choirboy. When he shows Counter, every Strike I throw comes back at me. Every verse he sings makes his punches heavier. Hit him between hymns.'),
  T('envelope', 'Whitcomb’s envelope', 'cat', 'An envelope, Walter. Twenty dollars and the sit-down is over. No clue, no memory. Just money. When did money ever hurt you?'),
  T('timed', 'Fight types', 'kessler', 'He’s looking for the door. A few turns and he’s gone. Put him down before the count runs out.'),
  T('ward', 'Fight types', 'kessler', 'Somebody’s in the way. Their minutes aren’t mine: if they go down, the fight’s still mine, but there’s nothing in it for me.'),
  T('ambushed', 'Ambush', 'cat', 'They found you on the way, Walter, and they always swing first. The hotter the city runs, the more of them find you. Keep it quiet and you walk in peace.'),
  T('knockout', 'Knockout', 'kessler', 'Careful. Lose sixty minutes in one fight and I go down: three quarters of an hour on the pavement, and a Wound in my deck to remember it by.'),
  T('edge', 'Edge and Cool', 'cat', 'Feel that, Walter? That’s Edge. Every hit lands that much harder till this fight is over. They can have it too. Cool is the same for keeping your head: every Calm card covers more.'),
  T('rattled', 'Rattled and Off balance', 'kessler', 'Got him rattled: he takes half again from everything I hit him with. Off balance is the other one: his moves land softer and his lies hold less. The number is how many turns it lasts. It cuts both ways: when I’m the one rattled, I pay half again.'),
  T('guard', 'Guard', 'kessler', 'He’s got his guard up. That eats the first of whatever I throw. It’s gone once he makes his move, so either I break it now or I save the big one.'),
  T('tricks', 'Their tricks', 'cat', 'See the red mark with no number, Walter? That one’s all his. Nobody else in town does it. Hold still over it and I’ll tell you what it is.'),
  T('cracking', 'Cracking', 'kessler', 'That’s a crack in him. It hurts him by itself every time he goes to move, right past his lies. A little less each time, so keep it topped up.'),
  T('wound', 'Wound', 'kessler', 'A Wound. Dead weight in my hand. The chapel takes all of them out for five dollars at the poor box. A bandage takes one. The lighter burns one.'),
  T('regret', 'Deep wound', 'kessler', 'That one costs me every time I draw it. Minutes, gone, just for looking at it. The chapel takes it out with the rest.'),
  T('dirty', 'Dirty (card flag)', 'cat', 'That red stain is a dirty card. Cheap, Walter, and it hits like the old days. The price comes later and nobody shows you the bill. Except me, and I never ask.'),
  T('echo', 'Echo (Déjà vu)', 'kessler', 'Déjà vu. I’ve done this before. Play it, and whatever I did last this turn happens again at the start of the next one, free.'),
  T('sellout', 'Sell out (keyword)', 'cat', 'It costs you nothing, Walter. Well. It costs another card from your hand, burned. You won’t miss it.'),
  T('fades', 'Fades (keyword)', 'cat', 'That one won’t wait for you. Still in your hand when the turn ends and it’s gone. Gifts are like that.'),
  T('hold', 'Hold and Opener', 'kessler', 'The lie I caught. It’s in my hand from the first deal, and it stays there turn after turn: it waits for him to tell it again.'),
  T('burn', 'Burn (keyword)', 'kessler', 'Burned. Gone till this fight is over. It comes back to the deck after.'),
  T('finisher', 'Finishers', 'kessler', 'A big one. Costs most of my matches, and it pays off everything I’ve built up this fight. Save it for when there’s something to pay off.'),
  T('drawone', 'DRAW ONE', 'kessler', 'Short a card? One match buys me one more off the top. Once a turn.'),
];

export const TEACH_LINE: Record<string, TeachLine> = Object.fromEntries([...TEACH_NIGHT, ...TEACH_FIGHT].map((t) => [t.key, t]));
