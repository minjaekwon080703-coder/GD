// The suspects’ and street enemies’ own lines (docs/Writing.md, sections 3 and 4), lifted by tools/barks/barks.py.
// Keyed by enemy id, then by move name in lower case (start, pressure, pressure-dirty and the rest by their heading).
// "@late" keys are Shaw’s late-loop versions. Do not edit by hand: edit Writing.md and run the script.
export const BARKS: Record<string, Record<string, string[]>> = {
 "moreau": {
  "start": [
   "Mr. Kessler. We're closed. I'm only finishing some prints. Was it a portrait you wanted?",
   "Mr. Kessler, is it? Forgive me, I don't... I come here for the quiet. Sit, if you must.",
   "It's nearly four in the morning. Whatever this is, surely it might have waited for daylight. It can't? No. I don't suppose it can.",
   "They told me you'd been asking around tonight. I have nothing to add. I said all of it at the time."
  ],
  "small lie": [
   "Portraits and weddings, Mr. Kessler. I've never done news work. I wouldn't know how."
  ],
  "fake alibi": [
   "That night I locked up at six and went home. The studio was dark until morning. Anyone on the hill will tell you."
  ],
  "when a lie is caught": [
   "I... no. Allow me to say that again.",
   "That isn't what I was told to... that isn't what I meant.",
   "You're not supposed to ask it that way.",
   "I already said that. You let me say it.",
   "It was good enough for a courtroom, Mr. Kessler.",
   "You can't take a thing back out once it's said. Can you?",
   "I hadn't finished the sentence.",
   "How do you know what I was going to say?",
   "You're answering before I've lied. I mean before I've spoken."
  ],
  "the matchbook": [
   "That's one of mine. I had one box printed, one winter, and I never ordered more. Where did you get it?",
   "You carry a lighter. I've watched you use it twice tonight. What's the matchbook for?",
   "Put that away. Please."
  ],
  "fuss with the trays": [
   "One moment. This print has had its two minutes. If I leave it, it's ruined.",
   "The fixer's going off, you can smell it. I have to change the bath. It won't take long.",
   "Sixty-eight degrees. It has to be sixty-eight. Go on, I'm listening.",
   "Let me finish this. I count the sips. It's a habit.",
   "My glasses. They fog in here. One moment.",
   "I had my change in a certain order. Now I'll have to count it again."
  ],
  "pressure": [
   "You needn't lean across the table.",
   "I'm answering. I'm answering as fast as I can.",
   "My hands always do that. It's the chemicals."
  ],
  "pressure-dirty": [
   "There's no call for that.",
   "All right. All right. You've made your point.",
   "You were gentler the last time you wanted something from me."
  ],
  "ask for a lawyer": [
   "I should like to telephone my attorney. I'm permitted that. Even by you.",
   "I believe I've said enough without counsel present. I know a man downtown.",
   "I want it set down that I asked for an attorney. You write things down. I've seen you.",
   "He's on his way. Once he arrives I shan't say another word.",
   "That's him at the door. Good night, Mr. Kessler. Mind the step.",
   "I've nothing more for you. The door sticks. Pull it hard.",
   "We're finished. I'd ask you not to come back, but you will."
  ],
  "he cracks": [
   "Enough. They're your lines. I've only ever been reciting them. Bottom drawer of the flat file. Take it.",
   "Don't make me say it the long way. You wrote it, I pasted it, and it's in the drawer."
  ],
  "he breaks, with a hole": [
   "All right. I made it. A scalpel, gum, and a second negative to hide the seam. It's the best work I ever did, and I've been sick about it since.",
   "It was a paste-up. Two pictures. I kept the pieces. Is that what you came to hear?",
   "Yes. Yes. I made it. And I wasn't alone in the room."
  ],
  "burn the negatives": [
   "These are nothing. Old sittings. I should have cleared them out years ago.",
   "It's nitrate stock. It goes up like paper. You'd better stand back from the tray.",
   "There. Whatever you came for, it isn't here now.",
   "It's only a strip from my wallet. A man can burn his own property in an ashtray."
  ],
  "i've told this before": [
   "I've told this before. Tonight, I think. Have I? Never mind.",
   "You're going to ask about the print. I don't know how I know that.",
   "I had the answer ready before you sat down. That's never happened to me."
  ]
 },
 "vivian": {
  "start": [
   "Inspector. You still take it neat, I suppose. I shan't be pouring.",
   "This candle is for Edmund. You may wait until it's lit, Inspector, or you may leave.",
   "I heard you were paying calls tonight. I've had three years to prepare for one. Sit down.",
   "I feel as though I've sat across from you a great many nights. Perhaps I have."
  ],
  "lie": [
   "Edmund thought the world of you, Inspector. He always said you were a good man."
  ],
  "the lie is caught or torn down": [
   "No? Then tell me what he did say.",
   "You'd know better than I what he thought of you. Go on.",
   "Thank you. That's the first true thing you've brought to this table."
  ],
  "silence": [
   "She says nothing. She turns her glass a quarter turn.",
   "She waits. She was married to a deadline for twenty years.",
   "Nothing. Somewhere a clock does the talking."
  ],
  "hard look": [
   "You sat at my table. I should like you to remember what we served.",
   "I thanked you. In open court, in front of everyone. Do you remember that, Inspector? I do.",
   "Mr. Abrams sent me a card when Edmund died. He sent it from a cell."
  ],
  "composes herself": [
   "Forgive me. I don't do this in public.",
   "One moment. ...There. Go on.",
   "She straightens the veil. Her hands are steady again."
  ],
  "pressure": [
   "That's a leading question, Inspector. I was married to an editor.",
   "You're avoiding a noun. I can hear the hole where it goes.",
   "Ask it plainly and I shall answer plainly."
  ],
  "pressure-dirty": [
   "Is that how it was done to Mr. Abrams?",
   "Go on. I'd rather know what you are.",
   "Edmund said you had a gentle way with witnesses. He was wrong about a number of things."
  ],
  "she leaves": [
   "It's one o'clock. I have a candle to light.",
   "I've waited three years, Inspector. I can wait another night. Mr. Abrams can't.",
   "Good night. You know where I'll be. You always seem to."
  ],
  "his last story": [
   "He left it in the typewriter. Page nine stops in the middle of a sentence.",
   "Shall I read you some? I have it by heart. I was always his first reader.",
   "\"Men put away on bought evidence.\" His phrase. He was rather proud of it."
  ]
 },
 "whitcomb": {
  "start": [
   "Kessler. You'll forgive the noise, we go to press at two. Sit down, sit down. I can give you until my attorney arrives.",
   "Kessler. Have a drink. It's the Deacon's whiskey and I'm only renting the chair. My man is on his way over.",
   "I was told to expect you. I've had the switchboard hold a line for my attorney.",
   "My attorney's downstairs already. I can't think why I sent for him so early."
  ],
  "lie": [
   "The night poor Edmund died I'd gone home by midnight. I wasn't in the building. Ask the night desk."
  ],
  "the lie is caught or torn down": [
   "Did I say midnight? One loses track, three years on.",
   "The night desk again. I ought to pay those men less.",
   "Now that's good legwork. I could use a man like you on the city side."
  ],
  "make a call": [
   "Excuse me. Hello, pressroom? Hold the front page. I want another look at the Abrams head.",
   "One moment, Kessler. Operator, get me circulation.",
   "Forgive me, this won't keep. ...Yes. Yes. No. Six o'clock sharp."
  ],
  "the envelope": [
   "Let's be businesslike. You were paid once for very little trouble. Here's the same again for less.",
   "Take it. Nobody was ever the poorer for an envelope from me.",
   "Sensible. Good night, Kessler. You'll see yourself out."
  ],
  "hurry the lawyer": [
   "Operator, try his club. Tell him to take a cab and charge it to the paper.",
   "He's on his way across town, I'm told. You've a few minutes yet.",
   "I pay that firm by the year. They can very well run."
  ],
  "he walks out": [
   "Ah, here he is. Kessler, my attorney. My attorney, the door.",
   "That will be all. Read the late edition. It's a good one.",
   "Our time's up. I did enjoy it."
  ],
  "pressure": [
   "Easy, now. I've been leaned on by department stores.",
   "You've a salesman's patience, Kessler. I say that as one.",
   "I saved this paper. Write that down before you write anything else."
  ],
  "pressure-dirty": [
   "There's the man I heard about.",
   "Careful. I buy ink by the ton.",
   "There are forty men in my pressroom and I know every one by name. Shall I call a few up?"
  ],
  "run it in the late edition": [
   "Stop the press. \"Private detective harasses publisher.\" How's that for a second head?",
   "I can have your name on every doorstep by five. Give me a reason not to."
  ]
 },
 "deacon": {
  "start": [
   "Brother Kessler. The boy let you by, then. I'm glad. Sit. I've kept your chair.",
   "You've come to the right house at last, if at the wrong hour. Kneel or sit. I'll be praying for Mr. Abrams at six either way.",
   "They tell me you've been breaking china all over town. Sit. Nothing in here breaks.",
   "I've set a third place tonight. I had a feeling about the company."
  ],
  "sermon-motive": [
   "A man doesn't kill over ink, Brother Kessler. Ink dries. Edmund Lark hadn't an enemy in this city worth the price of a bullet."
  ],
  "sermon-means": [
   "A poor night man named Malone took that picture and swore to it, and then the bay took Malone. There's nothing in my keeping but hymnals."
  ],
  "sermon-opportunity": [
   "The night Edmund Lark died I was at evening service, and Silas Crane sat in the pew beside me. Two hundred souls will tell you so."
  ],
  "a sermon is caught or torn down": [
   "Mm. You've been reading my ledger over my shoulder.",
   "Then I stand corrected, and gladly. I've been waiting for you to correct me.",
   "Amen. Say the rest."
  ],
  "nod to the boys": [
   "Brothers. Remind Mr. Kessler whose house this is.",
   "Gently. He's a guest.",
   "A little correction. He'll thank us for it."
  ],
  "pour a drink": [
   "You'll take a glass. I don't trust a man who won't sit through a pour.",
   "Slowly, now. The night is long, and it's been long before.",
   "To Silas. He's poorly."
  ],
  "leverage": [
   "I have a picture of you, Brother Kessler. I'd know you by it better than your own mother would.",
   "You handed it to me yourself. I told you then: a stove forgives nothing. A drawer forgives everything, in time.",
   "Three years it has sat four feet from that chair. You never once asked to see it."
  ],
  "pressure": [
   "That's it. Ask like a man who wants the answer.",
   "You're nearer than you were.",
   "Patience. I've had three years of it on your account."
  ],
  "pressure-dirty": [
   "Put that in the ledger too.",
   "I've seen you do that to better men, for money.",
   "That's the old Kessler. I was hoping to meet the other one."
  ],
  "the caller": [
   "A voice on the telephone, you say. Well. I wondered when it would get round to you."
  ],
  "absolution": [
   "Rise, brother. It's forgiven.",
   "He falls and I am the stronger for it. That's the arithmetic of a congregation."
  ],
  "the interrogation ends without a break": [
   "We're done for tonight. The door you came in by.",
   "It's four o'clock. I have prayers to say for a man you know."
  ],
  "he breaks": [
   "If he burns it: *He watches. He says nothing.",
   "If he carries it: Then go on, Brother Kessler. It's later than you think."
  ]
 },
 "nobody-1": {
  "start": [
   "Who wants to know? I'm taking the air, see. A fella's got a right to air."
  ],
  "i was home all night": [
   "I was home all night. Ask the missus. No. Don't ask the missus."
  ],
  "the lie is caught": [
   "All right, so I was out. Out ain't a crime. It's about the only thing in this burg that ain't."
  ],
  "clam up": [
   "I don't remember. That's what the rye is for.",
   "I got nothing to say, and I'm saying it.",
   "Stand me a drink and maybe it comes back. No? Then nuts to you."
  ],
  "bolt": [
   "I'm gonna be sick. Stand back. Further.",
   "That a copper behind you?",
   "I gotta see a man. Any man."
  ],
  "he gets away": [
   "You never saw me, mac! Nobody does!"
  ],
  "he breaks": [
   "He coughed. All night at the bar, that cough, right in my ear. I went out after him to tell him so. That's all I meant to do, mister. Tell him."
  ]
 },
 "nobody-2": {
  "start": [
   "You're on Coyle's pier, mac. Down here a fella asks before he talks."
  ],
  "i was home all night": [
   "I was home all night. In the sack by ten. I got the early shift."
  ],
  "the lie is caught": [
   "So I was down here. I'm always down here. That's the job, ain't it?"
  ],
  "clam up": [
   "Take it up with Mike.",
   "I don't know you and I don't know him.",
   "I open my yap and I'm in the bay by breakfast."
  ],
  "bolt": [
   "Somebody's calling me.",
   "The boys are coming back. You wanna be here for that?",
   "I'm taking a powder. Try and stop me."
  ],
  "he gets away": [
   "You're dead on this pier, shamus! Dead!"
  ],
  "he breaks": [
   "He was on our pier and he wouldn't say whose man he was. Nobody stands on the pier. That's the rule. I didn't make the rule."
  ]
 },
 "nobody-3": {
  "start": [
   "Move along. Nothing to see. I said move along, Kessler. Sure, I know you."
  ],
  "i was home all night": [
   "I went off duty at midnight and I went home. It's in the book."
  ],
  "the lie is caught": [
   "The book says what the sergeant writes in it. You of all people ought to know."
  ],
  "clam up": [
   "I ask the questions. That's what the buttons are for.",
   "You're a private citizen, peeper. I don't owe you the time of day.",
   "Write the commissioner."
  ],
  "bolt": [
   "I'm calling this in.",
   "There's a call box on the corner. I'm going to it. Don't tail me.",
   "My relief's due. I'm walking to meet him."
  ],
  "he gets away": [
   "You got no badge, Kessler! Chew on that!"
  ],
  "he breaks": [
   "He laughed at me. An old man coughing on a crate, and he took one look at the uniform and laughed. I've had a lousy year. I've had ten of them."
  ]
 },
 "nobody-4": {
  "start": [
   "I don't want no trouble, mac. I'm just hunting the way back to the ship."
  ],
  "i was home all night": [
   "I was aboard all night. That's home. Ask the watch."
  ],
  "the lie is caught": [
   "So I came ashore. Every swab comes ashore."
  ],
  "clam up": [
   "I don't talk to the shore patrol, and you ain't even that.",
   "Name, rate and nothing.",
   "I ship out at six. Whatever this is, it ain't my lookout by breakfast."
  ],
  "bolt": [
   "That's the liberty boat.",
   "I'm late. They shove off without you.",
   "I can outrun any landlubber in an overcoat."
  ],
  "he gets away": [
   "Six o'clock, mac! I'm gone at six!"
  ],
  "he breaks": [
   "I figured him for dough. He had a handkerchief and eleven cents. I never even hit him hard. He just sat down and didn't get up."
  ]
 },
 "nobody-5": {
  "start": [
   "Off duty, bud. Flag's down. Try the stand up the street."
  ],
  "i was home all night": [
   "I turned the cab in at one and went home. It's on the trip sheet."
  ],
  "the lie is caught": [
   "Trip sheets get filled in at the end of the night. Everybody rounds."
  ],
  "clam up": [
   "I drive, see. I don't see who gets in and I don't see who gets out.",
   "Meter's off. So's the gab.",
   "You want a story, it's two bits a mile."
  ],
  "bolt": [
   "That's my hack. I left her running.",
   "I got a fare waiting.",
   "I'm gonna get in and drive, and you're gonna let me."
  ],
  "he gets away": [
   "Get a hack license and chase me, bud!"
  ],
  "he breaks": [
   "He stiffed me once. Forty cents, before the war. I seen him under the lamp tonight and I says to myself, that's the guy. Forty cents. I don't know what happened after that."
  ],
  "spotting him before 3:15": [
   "A rummy at the bar, loud about another man's cough.",
   "The pub",
   "One of Coyle's, young, kicking a crate to pieces.",
   "A Docks corner",
   "A beat cop walking too fast for his beat.",
   "Downtown",
   "A sailor losing at cards and not laughing about it.",
   "The pub's card game (a proposal)",
   "A hackie who looked twice at somebody on the pavement.",
   "The diner (a proposal)"
  ],
  "shout for help": [
   "Hey! Somebody! He's rolling me!",
   "There's a gap in that fence. Don't ask me how I know.",
   "Mike! Boys! Over here!",
   "Under the pier. I could do it blind.",
   "Officer needs help! On the double!",
   "That alley goes clean through. I walk it every night.",
   "Shipmates! Over here!",
   "Third ladder down. I never been here, but I know it.",
   "Hey! Any hackie! Give a guy a hand!",
   "Engine's warm. Funny. I don't remember leaving her running."
  ]
 },
 "dock-thug": {
  "swing": [
   "Wrong pier, pal.",
   "Keep walking, mac. No? Suits me."
  ],
  "heavy swing": [
   "This one's from the union.",
   "Hold still, chump."
  ],
  "grab": [
   "Where you think you're going?",
   "Gotcha. Now we talk."
  ],
  "dirty boot": [
   "Stay down there, see?",
   "Ain't nobody looking, pal."
  ],
  "bottle": [
   "Have one on me.",
   "Bar's closed, mac."
  ],
  "knows your hook": [
   "You always lead with that.",
   "I seen that one. Couldn't tell you where."
  ]
 },
 "hired-muscle": {
  "shove": [
   "Outta the way.",
   "Back up, bub."
  ],
  "wind up": [
   "Gimme a second.",
   "Stand right there."
  ],
  "swing": [
   "There.",
   "That's what they pay me for."
  ],
  "bear hug": [
   "C'mere.",
   "Easy. It goes quicker if you don't fight."
  ],
  "shrug it off": [
   "That all you got?",
   "My old lady hits harder."
  ],
  "charge": [
   "Coming through.",
   "Move or don't."
  ]
 },
 "pickpocket": {
  "lift": [
   "Beg pardon, mister. Awful crowded tonight.",
   "You dropped something. No, my mistake."
  ],
  "jab": [
   "Hands off the merchandise!",
   "Mind the coat, will you?"
  ],
  "run": [
   "It's been a pleasure.",
   "Much obliged for the loan."
  ],
  "trip": [
   "Mind your feet, pops.",
   "Watch the curb."
  ],
  "quick hands": [
   "Heavier poke than you look.",
   "You carry too much, friend."
  ],
  "knows the alleys": [
   "No time to chin.",
   "I know a shortcut. Funny. I only just thought of it."
  ]
 },
 "knife-man": {
  "cut": [
   "Just a little one.",
   "Hold still. It goes in cleaner."
  ],
  "feint": [
   "Look here, peeper.",
   "Which hand? Guess."
  ],
  "lunge": [
   "Now.",
   "Here it comes."
  ],
  "twist": [
   "That one's open already.",
   "I'll find the sore spot."
  ],
  "open the old cut": [
   "Somebody's been at you before me.",
   "Same spot. It's only manners."
  ],
  "bleed": [
   "You're leaking, mister.",
   "Take your time. I got all night."
  ]
 },
 "crooked-cop": {
  "nightstick": [
   "Resisting. I seen it.",
   "That's for my trouble."
  ],
  "flash the badge": [
   "You know what this tin says?",
   "This makes it legal, shamus."
  ],
  "call backup": [
   "Give me a hand over here!",
   "Get round here. I got a live one."
  ],
  "cuffs": [
   "Mitts. Now.",
   "The bracelets'll slow you down."
  ],
  "write you up": [
   "Your name's going in the book, Kessler.",
   "Every prowl car in town hears about you tonight."
  ],
  "call it in": [
   "Send another one.",
   "I said more men!"
  ]
 },
 "corner-boy": {
  "jab": [
   "Sock him, Eddie!",
   "My turn!"
  ],
  "mouth off": [
   "Get a load of the old-timer.",
   "Swell hat, pops. Your old lady pick it?"
  ],
  "scatter": [
   "I ain't dying for no corner!",
   "Nuts to this. I'm gone!"
  ],
  "gang up": [
   "All together!",
   "Now, now, now!"
  ],
  "another one": [
   "Room for one more?",
   "I heard there was a party."
  ]
 },
 "deacons-man": {
  "sap": [
   "Evening, Mr. Kessler.",
   "Nothing personal, you understand."
  ],
  "hold him": [
   "I have his arms.",
   "Keep him still for the man."
  ],
  "message from the deacon": [
   "The Deacon says you're in his prayers.",
   "The Deacon says stop asking."
  ],
  "work him over": [
   "One. Two.",
   "He said to be thorough."
  ],
  "hold him, with a wound": [
   "Tighter this time.",
   "Mind his ribs. No, don't."
  ],
  "message received": [
   "He said to say it louder.",
   "This time you'll remember it."
  ]
 },
 "coyle": {
  "start": [
   "Nobody sees the old man. Turn around, copper."
  ],
  "hook": [
   "My pier.",
   "I held this pier in the strikes against better men than you."
  ],
  "iron grip": [
   "Twenty years on the hook. Feel that.",
   "I've carried cargo heavier than you."
  ],
  "rally": [
   "Earn your pay, boys!",
   "All hands. Now!"
  ],
  "haymaker": [
   "Good night, copper.",
   "Over the side with him."
  ],
  "a dockhand's swing": [
   "For Mike!",
   "Get the bum!"
  ],
  "a dockhand arrives": [
   "You holler, Mike?",
   "Which one is he?"
  ],
  "coyle falls": [
   "All right. All right. He's back of the crates. He's been asking for a priest or a cop. You ain't either one."
  ],
  "the dockhands scatter": [
   "Mike's down. I'm blowing.",
   "I never liked this pier."
  ]
 },
 "choirboy": {
  "start": [
   "The Deacon is not receiving. Go home, please."
  ],
  "jab": [
   "Hands up. You were taught better.",
   "One. And one."
  ],
  "counter": [
   "Come. Hit me.",
   "I wait for you."
  ],
  "hook": [
   "This is the left.",
   "You drop your right. Always."
  ],
  "verse": [
   "He sings, low, in Russian. You don't know the words.",
   "Another verse. He keeps time on his own chest."
  ],
  "a dirty card slips past him": [
   "That is not boxing.",
   "In the ring they stop a fight for this."
  ],
  "he falls": [
   "Enough. You hit like a man who needs it more than I do. Go in. He is expecting you. He is always expecting."
  ]
 },
 "shaw": {
  "start": [
   "You got your man. Swell. Case closed, Walt. Go home."
  ],
  "start@late": [
   "You're going in there to say it. I know. I've watched you climb these steps before. Don't ask me how."
  ],
  "nightstick": [
   "Go home, Walt.",
   "I'm asking nice."
  ],
  "nightstick@late": [
   "Not tonight. Not any night.",
   "You sing and I go down with you."
  ],
  "grapple": [
   "Same as the academy. You never did get out of this one.",
   "Quit it. Just quit."
  ],
  "grapple@late": [
   "I know where your hands go now.",
   "You pulled this last night. And the night before."
  ],
  "shoulder charge": [
   "Stay down!",
   "I closed it once. I'll close it again."
  ],
  "shoulder charge@late": [
   "Turn around, Walt!",
   "I'm keeping the both of us out of that building."
  ],
  "a remembered move": [
   "I know that trick.",
   "That one's yours. Couldn't say where I picked it up."
  ],
  "a remembered move@late": [
   "You taught me that one. Last night.",
   "I dream your fights, Walt."
  ],
  "he falls": [
   "You keep pulling that thread and it's the both of us, Walt. Both."
  ],
  "he falls@late": [
   "Go on, then. Say it. See if the morning comes for either one of us."
  ]
 }
};
