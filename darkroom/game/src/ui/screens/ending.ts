// The nine endings (Writing 2 - scenes.md, section 6), played as a strip of film (picked Dec 10, 2026):
// the frames run along the top, the current one opens up big with his line under it, and the last frame is
// the ending's photo with its stamp and, where one is written, the voice's last line in white.
// Sol Abrams is only ever a black silhouette (decided Dec 10), never his face.
// Frames are built from the game's real art: the backdrop strips, the kit pieces and the ending photos.
// Nothing in an ending is a lie, so nothing here is marked.
import { ENDING_GLIMPSE } from '../../data/crosslinks';
import type { EndingId } from '../../engine/night';
import { typedHtml } from '../typer';
import { esc } from '../util';
import { catHtml } from '../cat';
import type { CatPose } from '../cat';

const B = (id: string): string => `blobs/${id}.webp`;
// the places (Screen-backdrops-street / -rooms) and the table's edge
const P = {
  docks: B('8d25bc356a914feac48febc812764e71'), downtown: B('6708da260ea8bbbd6d12a1d73c3757fa'), hills: B('65f9ea65b5de1617a65f44706f9ae3b2'),
  waterfront: B('de6029cceecd700008014ae5f8f24af2'), precinct: B('0adfe47dbf5f18ebfb41e06e50e6c4ff'), courier: B('149cd72916e165008accc956174b74e4'),
  jazz: B('be4a307e6bde773f124b1c55a9cc221d'), pub: B('c223aadf5081f2bc2311767899dbad03'), table: B('55255766a07f98ccbf7778f2bb1e739c'),
  chapel: 'game/map/print-chapel.webp',
} as const;
type Place = keyof typeof P;
/** A thing laid on the frame: a kit piece, a print, or Abrams's silhouette. */
const KIT = { ledger: 'game/kit/notebook.webp', notebook: 'game/kit/notebook.webp', lighter: 'game/kit/lighter.webp', clock: 'game/kit/clock-face.webp', phone: 'game/map/print-phone.webp', envelope: 'game/kit/envelope.webp', abrams: 'game/kit/silhouette.webp' } as const;
type Thing = [what: keyof typeof KIT, css: string];

interface Frame { at: Place; look?: string; on?: Thing[]; line: string }
const DIM = 'grayscale(1) brightness(.6)';
const DAWN = 'grayscale(1) brightness(1.45) contrast(.8)';
const RED = 'grayscale(1) sepia(1) hue-rotate(-50deg) saturate(4) brightness(.55)';
const ON_TABLE = (w: keyof typeof KIT, rot = -6): Thing => [w, `left:20%;top:12%;width:60%;rotate:${rot}deg`];
const ABRAMS = (css: string): Thing => ['abrams', css];

const PHOTO: Partial<Record<EndingId, string>> = {
  confession: 'eda24950da0517cdd2bfe0bcabee86b9', 'too-late': '84783f097830b403218272ba5017caf2', burned: '67c7a3e66d39f719e073000199926b28',
  'new-fixer': '52fcf965fbe1fdd7a9ef45f7df06a33a', 'silent-dawn': '83f11ec595a05693989e890e4a089f24', silenced: '99498d1433db5ce61e2a02f86b2896db',
  'half-truth': '2ea94a90b8ca096abdbb044c0682835b', 'too-many-loops': 'de28550cf96bce341fe9a4b265fd1b1c', erased: '0ae69f67f01cc51806a0e0af124deab3',
};
/** The four other heroes' 21 ending photos share one sheet (6 x 4 cells of 940 x 704), so they cost the build one file. */
const SHEET = '7d0a98de22738ffb74aebbc3ba0f2316';
const CELL: EndingId[] = [
  'two-names', 'fathers-name', 'like-father', 'wrong-man', 'ray-too-many-loops',
  'he-walks-in', 'called-in', 'the-ferry', 'new-books', 'strangers-grave', 'nora-too-many-loops',
  'cleared', 'stopped', 'the-last-note', 'took-the-fall', 'john-too-many-loops',
  'stay-granted', 'out-of-turn', 'on-retainer', 'the-friends-name', 'pruitt-too-many-loops',
];
const NAME: Record<EndingId, string> = {
  confession: 'CONFESSION', 'too-late': 'TOO LATE', burned: 'BURNED', 'new-fixer': 'THE NEW FIXER', 'silent-dawn': 'SILENT DAWN',
  silenced: 'SILENCED', 'half-truth': 'HALF TRUTH', 'too-many-loops': 'TOO MANY LOOPS', erased: 'ERASED',
  'two-names': 'TWO NAMES', 'fathers-name': 'FATHER\'S NAME', 'like-father': 'LIKE FATHER', 'wrong-man': 'WRONG MAN', 'ray-too-many-loops': 'TOO MANY LOOPS',
  'he-walks-in': 'HE WALKS IN', 'called-in': 'CALLED IN', 'the-ferry': 'THE FERRY', 'new-books': 'THE NEW BOOKS', 'strangers-grave': 'STRANGER\'S GRAVE', 'nora-too-many-loops': 'TOO MANY LOOPS',
  cleared: 'CLEARED', stopped: 'STOPPED', 'the-last-note': 'THE LAST NOTE', 'took-the-fall': 'TOOK THE FALL', 'john-too-many-loops': 'TOO MANY LOOPS',
  'stay-granted': 'STAY GRANTED', 'out-of-turn': 'OUT OF TURN', 'on-retainer': 'ON RETAINER', 'the-friends-name': 'THE FRIEND\'S NAME', 'pruitt-too-many-loops': 'TOO MANY LOOPS',
};
const VOICE: Partial<Record<EndingId, string>> = { confession: 'Good morning, Walter.', 'half-truth': 'Nearly, Walter.' };
/** Ray's line under the stamp (his game has no voice; Script, section 7). */
const UNDER: Partial<Record<EndingId, string>> = {
  'wrong-man': 'Kessler hums the whole way down to the cells. It’s the tune Mother used to sing.',
  'fathers-name': 'My sister writes from Oakland. She doesn’t put a return address.',
  'like-father': 'She doesn’t ask why. I didn’t either.',
  'two-names': 'Two names on one page. Mine’s at the bottom, where the typist signs.',
  'ray-too-many-loops': 'The ink’s up past my elbows now. It doesn’t bother me anymore.',
  // Nora's lines under the stamp (Script - Nora Malone, section 7).
  'strangers-grave': 'The take is out by three dollars. I stop counting it.',
  'the-ferry': 'A postcard from Oakland at Christmas. No message. Your sevens, crossed.',
  'called-in': 'I was right. That’s all I’ve got. I keep it in the drawer.',
  'new-books': 'Everybody owes somebody. Now they owe me.',
  'he-walks-in': 'You call me Nora all the way down the steps. Nobody else does.',
  'nora-too-many-loops': 'They always keep.',
  // John's lines under the stamp (Script - John Doe, section 7).
  cleared: 'The tall one never knew I was there. Maybe that’s for the best. Maybe it ain’t.',
  stopped: 'I stopped it. I didn’t fix it. I’m learning those are different.',
  'the-last-note': 'No new mark. Seven’s enough for anybody.',
  'took-the-fall': 'At least the bench is free.',
  'john-too-many-loops': 'I make another mark. There’s no room. I make it anyway.',
  // Pruitt's lines under the stamp (Script - Harold Pruitt, section 6).
  'stay-granted': 'Thirty days. The man in the booth is still out there. So is the friend. I still don’t know they’re the same.',
  'out-of-turn': 'I kept faith with Sol. I broke it with everybody else. I’ve done the arithmetic both ways. It comes out the same.',
  'on-retainer': 'The Deacon calls me counsellor. He means it as a compliment. I take it as one.',
  'the-friends-name': 'Come back tomorrow, he says. There is one. I bill nobody.',
  'pruitt-too-many-loops': 'Three years, they called me. They had no idea.',
};

// The frames before the photo. The photo's own line is LAST. Lines marked DRAFT in Gameplay.md are the ones
// added so a frame with Abrams's silhouette makes sense.
const FRAMES: Record<EndingId, Frame[]> = {
  // ---- Harold Pruitt (Script - Harold Pruitt, section 6). The judge's hall is up in the Hills. ----
  'stay-granted': [
    { at: 'hills', look: DIM, line: '5:00. The judge’s hall. He reads the petition in his dressing gown, page by page. Every fact in someone else’s words.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('envelope', -3)], line: 'He signs. A thirty-day stay. “This isn’t enough to free him, Harold. It’s enough to keep him alive while somebody finds the rest.”' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: '5:40. The attorney room. The silhouette behind the glass. I put the stay against the glass so he can read the seal.' },
    { at: 'downtown', look: 'grayscale(1) brightness(.8)', line: '“Come back tomorrow,” he says. For once there is one.' },
  ],
  'out-of-turn': [
    { at: 'hills', look: DIM, line: '5:00. The judge’s hall. I don’t open my briefcase. I just say it.' },
    { at: 'hills', look: 'grayscale(1) brightness(.8)', line: 'Who paid. Who arranged it. Who pulled the trigger, and when, and why. Four minutes.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%']], line: 'The judge says “Harold” twice, quietly, and then he says he has no choice. He’s right.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:60%;bottom:-6%;height:70%;opacity:.35')], line: 'Six o’clock. The stay is denied. There’s no lawyer to file again.' },
    { at: 'courier', look: 'grayscale(1) brightness(.8)', line: 'The morning papers have all of it. A disbarred lawyer’s word. It’s enough to start something. Not enough to stop anything.' },
  ],
  'on-retainer': [
    { at: 'jazz', look: DIM, line: 'The Deacon’s back room. A new office. A good desk. A pen laid out for me.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('envelope', 3)], line: 'I file the stay at five. It’s thin. The judge looks at my shoes and denies it.' },
    { at: 'downtown', look: DIM, on: [ABRAMS('left:60%;bottom:-6%;height:70%;opacity:.35')], line: '5:40. The attorney room. I don’t go in.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%']], line: 'Six o’clock. I’m at my new desk. Somebody brings coffee. I don’t drink it.' },
  ],
  'the-friends-name': [
    { at: 'hills', look: DIM, line: '4:50. The hill street. I walk him past the lamp. He doesn’t look up at it. I do.' },
    { at: 'hills', look: 'grayscale(1) brightness(.8)', line: 'The judge’s hall. He opens the door in his gown and looks at the tall man behind me and says “Walter Kessler” before either of us does.' },
    { at: 'hills', look: 'grayscale(1) brightness(.9)', line: 'He says it on the judge’s rug. The booth, the street and the hour. The lamp. The paste. Three years of my bills.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.8)', line: 'The judge sends him to the precinct to swear it, with two officers and his own coat. I don’t follow. It’s not mine to say. It never was.' },
    { at: 'downtown', look: 'grayscale(1) brightness(.55)', on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'They get the governor on the telephone at twenty to six. The judge does it himself, from the hall, in his slippers.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: '5:50. The attorney room. The glass. For the first time, the door beside it opens.' },
  ],
  'pruitt-too-many-loops': [
    { at: 'waterfront', look: DIM, line: '10:00. “You my lawyer?” I could say it with him now.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('envelope', -5)], line: 'The petition. Every page full of things I can’t say. I’ve written it so many times I could recite it. I can’t recite it.' },
    { at: 'downtown', look: DIM, on: [ABRAMS('left:60%;bottom:-6%;height:70%;opacity:.35')], line: 'The glass. “Come back tomorrow.”' },
  ],
  // ---- John Doe (Script - John Doe, section 7). The tank is the precinct's. ----
  cleared: [
    { at: 'waterfront', look: DIM, line: '3:15 comes and goes. The old man is coughing on his crate, mad as a hornet, alive.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.8)', line: 'The old man tells the sergeant everything. Whitcomb’s money. The Deacon’s word. A voice on a telephone. He doesn’t say whose.' },
    { at: 'precinct', look: DAWN, line: 'The sergeant tears up my pickup order. “Go home, John.” I tell him I ain’t got one. He says find one.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'A gate opens. A man with a pencil in his pocket walks out of it. He doesn’t know my name. Nobody does.' },
  ],
  stopped: [
    { at: 'hills', look: DIM, on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'I wait for him by the phone booth across from the Courier. Where it started.' },
    { at: 'hills', look: 'grayscale(1) brightness(.8)', line: 'He comes round the corner. He sees me. I see him. I don’t know what I’m going to do till I do it.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.8)', line: 'Then it’s over. No more nights. No more marks.' },
    { at: 'waterfront', look: DAWN, line: 'The old man’s dead on the pier, same as always. They’ve still got my description. It’s still the wrong face.' },
  ],
  'the-last-note': [
    { at: 'hills', look: DIM, on: [ON_TABLE('envelope', -4)], line: 'I write it sober, on Charlie’s best linen napkin. Every word. “The tall one in the booth. 2:20. I was on the bench.”' },
    { at: 'courier', look: DIM, line: 'I leave it in the phone booth across from the Courier, where he’ll stand tonight. I don’t sign it. He’ll know.' },
    { at: 'precinct', look: DIM, line: 'I don’t drink. I walk to the precinct and ask the sergeant to lock me in. He thinks I’ve gone soft.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.8)', line: 'Through the bars, before six, a man in a hat comes up to the desk. He’s got my napkin in his hand. He says his own name to the sergeant. Walter Kessler.' },
    { at: 'downtown', look: 'grayscale(1) brightness(.55)', on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'They get the governor on the telephone at twenty to six. I hear it through the wall.' },
    { at: 'waterfront', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'The dawn comes up white over the bay. Somewhere a gate opens.' },
  ],
  'took-the-fall': [
    { at: 'precinct', look: DIM, line: 'I tell the sergeant I did it. The old man on the pier. I tell it good. I’ve heard it told about me seven times.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('envelope', 3)], line: 'He slides the paper across. I sign it John Doe. It’s the only name they’ve got.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'Somewhere a gate opens for a man who didn’t do it. Another one shuts behind a man who didn’t either.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%']], line: 'They give me a pencil. I ask for one. They give me one.' },
  ],
  'john-too-many-loops': [
    { at: 'precinct', look: DIM, line: 'The tank. I’ve stopped counting. The wall’s all marks now, mine on top of mine.' },
    { at: 'pub', look: DIM, line: 'Charlie pours before I sit. I drink it. I always drink it.' },
    { at: 'waterfront', look: DIM, line: 'The old man dies at 3:15. I’m three streets away, telling a joke. I’ve told it a hundred times. It’s still funny.' },
  ],
  // ---- Nora Malone (Script - Nora Malone, section 7). The chapel is the Deacon's church. ----
  'strangers-grave': [
    { at: 'chapel', look: DAWN, line: 'Six o’clock. I kneel at the rail beside the Deacon and say the prayer for you. The words stop at the roof.' },
    { at: 'downtown', look: DIM, on: [ABRAMS('left:60%;bottom:-6%;height:70%;opacity:.35')], line: 'Across town a man dies for a picture you never took.' },
    { at: 'hills', look: 'grayscale(1) brightness(.8)', line: 'Sunday. Flowers on your grave. Somebody’s grave.' },
  ],
  'the-ferry': [
    { at: 'waterfront', look: DAWN, line: '4:08. The ferry slip. You’ve got your ticket in your hand and your collar up, left side first.' },
    { at: 'waterfront', look: 'grayscale(1) brightness(.8)', line: 'I could say his name to the ticket man. I could say it to anyone. I say “go on, then”.' },
    { at: 'docks', look: 'grayscale(1) brightness(.9)', line: 'You don’t wave. You were never one for waving.' },
    { at: 'downtown', look: DIM, on: [ABRAMS('left:60%;bottom:-6%;height:70%;opacity:.35')], line: 'Six o’clock. The man who hangs for your lie doesn’t know your name. Neither does the city. Only me.' },
  ],
  'called-in': [
    { at: 'precinct', look: DIM, line: 'I walk him in with his own sins in my handbag. He doesn’t look at me once.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('ledger', 4)], line: 'He tells them everything. The studio, the lines he learned, the eighteen dollars a month.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'The governor’s on the telephone by half past five. A gate opens, somewhere I’ll never see.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.7)', line: 'They take you down the stairs for perjury. You don’t say goodbye. You say “you sound just like him”.' },
  ],
  'new-books': [
    { at: 'jazz', look: RED, line: 'The Deacon’s chair. He’s in the next room, praying. I don’t wait for him to finish.' },
    { at: 'table', look: 'brightness(.45)', on: [ON_TABLE('ledger', -5)], line: 'His drawer. His key. My pen. I start a new page in red.' },
    { at: 'jazz', look: DIM, line: 'When he comes in, he sees me at the desk and stops. Then he smiles. He looks almost relieved.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock. I don’t go to prayers. Somebody has to keep the books.' },
  ],
  'he-walks-in': [
    { at: 'waterfront', look: DIM, line: '4:12. The 4:10 is gone, and you’re still on the dock. You didn’t get on.' },
    { at: 'waterfront', look: 'grayscale(1) brightness(.75)', line: '“If I go in, will you walk with me?” I’ve been walking with you all week, Dewey. You just kept going on ahead.' },
    { at: 'downtown', look: DAWN, line: 'The courthouse steps. You hold the door for me. You’ve never held a door in your life.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.7)', line: 'Across the hall, a man in a hat is giving his own name to a desk sergeant. You stop. You know him. He doesn’t know you.' },
    { at: 'downtown', look: 'grayscale(1) brightness(.55)', on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'They get the governor on the telephone at twenty to six. You say “I never took any picture” three times before they let you sit down.' },
    { at: 'waterfront', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'The dawn comes up white over the bay. Somewhere a gate opens.' },
  ],
  'nora-too-many-loops': [
    { at: 'chapel', look: DAWN, line: 'Six o’clock. The rail. The prayer. I’ve said it so often I hear it in my sleep. I don’t sleep.' },
    { at: 'table', look: 'brightness(.45)', on: [ON_TABLE('ledger', 3)], line: 'The take is out by three dollars. I enter it. I always enter it.' },
    { at: 'waterfront', look: 'grayscale(1) brightness(.3)', line: 'The bay’s up to my chin. It’s very calm under there. It’s very quiet.' },
  ],
  // ---- Ray Doyle (Script - Ray Doyle, section 7). The kitchen and bedroom are Shaw's house in the Hills. ----
  'wrong-man': [
    { at: 'precinct', look: DIM, line: 'I walk Walt Kessler up the precinct steps in my father’s handcuffs. He doesn’t say a word on the way. He hums.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.75)', line: 'The desk sergeant stands up. Pop comes out of his office in his blues and shakes my hand. He holds on a second too long.' },
    { at: 'table', look: 'brightness(.5)', on: [['clock', 'left:34%;top:6%;width:32%'], ON_TABLE('notebook', 3)], line: 'Kessler signs for all of it. The picture, the paste, the phone. He signs fast, like a man who’s practised.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:60%;bottom:-6%;height:70%;opacity:.35')], line: 'Six o’clock. The governor’s office is closed for one more hour. Nobody wakes a governor for a confession that clears no one.' },
  ],
  'fathers-name': [
    { at: 'hills', look: DIM, line: '5:10. The kitchen. Pop’s home early from the gate. He sees the carbon on the table and sits down across from it.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('envelope', 5)], line: 'He reads it the way he reads a menu. Then he puts his own handcuffs on the oilcloth between us.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.7)', line: 'We walk in together. The men stand up when he comes through the door. They don’t sit down when they see what he’s wearing on his wrists.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'The governor is on the telephone by half past five. A gate opens. A man with a pencil in his pocket walks out of it.' },
  ],
  'like-father': [
    { at: 'hills', look: 'grayscale(1) brightness(.35)', on: [['lighter', 'left:40%;top:30%;width:22%;rotate:-8deg']], line: '5:40. The carbon in one hand, a match in the other. I’m standing where he stood. I didn’t think I’d fit.' },
    { at: 'table', look: 'brightness(.4)', on: [ON_TABLE('envelope', -9)], line: 'It goes up quick. Carbons always do.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.8)', line: 'Monday the commissioner hands back my badge. Wednesday it’s a sergeant’s. Pop pins it on himself.' },
    { at: 'downtown', look: DIM, on: [ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock, a long time ago now. I don’t think about it. I’m good at not thinking about it. I had a good teacher.' },
  ],
  'two-names': [
    { at: 'precinct', look: DIM, line: '5:30. My father is sitting on the precinct steps with his hat off. Kessler walks past him and in. Pop doesn’t follow. Not yet.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('notebook', -3)], line: 'I sit down behind the desk sergeant’s typewriter. Kessler says it, word for word, and I type it. Three copies. No pencil.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.6)', line: 'When it’s done I go out and sit on the step beside my father. We don’t say anything for a while. Then he puts his hat on and stands up.' },
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('notebook', 4)], line: 'He gives it to me in his own words. I type that too. 3:20, he says. Both at desks. Then: no. Then the truth.' },
    { at: 'downtown', look: 'grayscale(1) brightness(.55)', on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'They get the governor on the telephone at twenty to six. I can hear it through the wall. It’s the first log entry I’ve ever been proud of.' },
    { at: 'waterfront', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'The dawn comes up white over the bay. Somewhere a gate opens.' },
  ],
  'ray-too-many-loops': [
    { at: 'hills', look: DIM, line: '9:52. Pop’s kitchen. He’s in his blues. He hands me a coffee before I sit.' },
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%']], line: 'He knows what I’ll say. I know what he’ll say. We say it anyway. It’s the only conversation we have left.' },
    { at: 'precinct', look: DIM, line: 'I don’t go out tonight. Neither does he. The gate can find another lieutenant.' },
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock. We hear it from the kitchen, somehow. Neither of us gets up.' },
  ],
  confession: [
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('notebook')], line: 'I write my name in the notebook, under Crane’s. It’s the first thing I’ve signed in three years that was true.' },
    { at: 'precinct', look: 'grayscale(1) brightness(.7)', line: 'Mickey is sitting on the precinct steps behind me with his hat off. He doesn’t follow me in.' },
    { at: 'hills', line: 'A desk sergeant and a form. He asks what it’s regarding. I tell him: I walked Edmund Lark under that lamp, and I put Sol Abrams in the picture in my place.' },
    { at: 'downtown', look: 'grayscale(1) brightness(.55)', on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'They get the governor on the telephone at twenty to six. I can hear it through the wall.' },
    { at: 'waterfront', look: DAWN, on: [ABRAMS('left:44%;bottom:-4%;height:86%')], line: 'The dawn comes up white over the bay. Somewhere a gate opens, and a man with a pencil in his pocket walks out of it.' },
  ],
  'half-truth': [
    { at: 'table', look: 'brightness(.5)', on: [ON_TABLE('notebook', 4)], line: 'Crane’s confession goes in the way he signed it. Whitcomb’s money, the Deacon’s word, a voice on a telephone. No name on the voice.' },
    { at: 'downtown', look: DAWN, on: [ABRAMS('left:40%;bottom:-6%;height:90%')], line: 'The governor’s office calls the prison at half past five. Sol Abrams walks out of the gate at noon with a pencil in his breast pocket.' },
    { at: 'courier', look: DIM, line: 'The Courier runs it across the front page. Whitcomb isn’t at his desk to read it.' },
    { at: 'downtown', look: 'grayscale(1) brightness(1.1)', on: [ABRAMS('left:62%;bottom:-6%;height:70%')], line: 'I stand in the crowd at the gate. Abrams sees me and lifts his hand. He thinks I had something to do with it. He’s right.' },
  ],
  silenced: [
    { at: 'waterfront', look: DIM, line: 'I take the old man off Coyle’s pier before his quarter past three. He tells me all of it, and whose voice it was on the telephone. He’s glad it’s me he’s telling.' },
    { at: 'waterfront', look: 'grayscale(1) brightness(.25)', line: 'Nobody else is going to hear it. I see to that.' },
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:4%;bottom:-6%;height:80%;opacity:.35')], line: 'Six o’clock. Abrams goes without a word against anybody.' },
  ],
  burned: [
    { at: 'jazz', look: DIM, line: 'Crane is dead by the water, same as always. The Deacon opens the drawer and lays the key down between us.' },
    { at: 'table', look: 'brightness(.4)', on: [ON_TABLE('lighter', 8)], line: 'I use my own lighter. The film curls from the corner where I’m standing.' },
    { at: 'jazz', look: 'grayscale(1) brightness(.35)', line: 'He watches it go and says nothing. I’ve been preached at by experts. This is worse.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock. Abrams dies for a picture that doesn’t exist anymore. Nobody can ever prove a thing.' },
  ],
  'new-fixer': [
    { at: 'jazz', look: DIM, line: 'Crane’s chair is empty, the Deacon says. He doesn’t make it sound like an offer. He makes it sound like arithmetic.' },
    { at: 'jazz', look: RED, line: 'I sit down in it. It fits.' },
    { at: 'table', look: 'brightness(.4)', on: [['clock', 'left:34%;top:6%;width:32%;rotate:180deg']], line: 'Six o’clock. I don’t look at the clock.' },
  ],
  'silent-dawn': [
    { at: 'downtown', look: DIM, on: [['phone', 'left:58%;top:12%;width:34%;rotate:-3deg']], line: '' }, // the first line depends on how it came (lineFor)
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock. Abrams.' },
    { at: 'hills', look: 'grayscale(1) brightness(1.05) contrast(.85)', line: 'The sun comes up grey over the hill street. An ordinary morning. I’ve been asking for one for a long time.' },
  ],
  'too-late': [
    { at: 'precinct', look: 'grayscale(1) brightness(.6)', line: 'Crane is dead. I go in anyway. Past Mickey, past the man I used to be.' },
    { at: 'hills', look: DIM, line: 'A desk sergeant and a form. I say it. The same sentence, word for word.' },
    { at: 'downtown', look: DIM, on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'He writes it down and makes a call. Without the old man’s word, nobody will wake a governor at ten to six on the say-so of one ex-cop.' },
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%'], ABRAMS('left:6%;bottom:-6%;height:80%;opacity:.3')], line: 'Six o’clock comes while they’re still looking for a judge.' },
  ],
  erased: [
    { at: 'hills', look: DIM, line: 'He’s better at this than I am. He’s had more practice being me.' },
    { at: 'hills', look: 'grayscale(1) brightness(.3)', line: 'The street. The lamp. I look for the place I was standing, and' },
  ],
  'too-many-loops': [
    { at: 'table', look: 'brightness(.45)', on: [['clock', 'left:34%;top:6%;width:32%']], line: 'Seven nights. I had the sentence the whole time, and I never got it said.' },
    { at: 'downtown', look: DIM, on: [['phone', 'left:58%;top:12%;width:34%;rotate:3deg']], line: 'Ten o’clock. The telephone doesn’t ring for me.' },
    { at: 'docks', look: DIM, line: 'Mickey is at my door before the rain starts. He knows where I’ll walk, who I’ll see and what I’ll say to them. He’s got it written down.' },
    { at: 'pub', look: DIM, line: 'Shaw: I can fix it, Walt. I’ve got all the time in the world. Sit down.' },
  ],
};
/** The line under the photo, the last frame. */
const LAST: Record<EndingId, string> = {
  'wrong-man': 'Pop puts my old class photo back up straight.',
  'fathers-name': 'The house is for sale by spring. I don’t go back to get the radio.',
  'like-father': 'A cadet types my reports. Clean carbons. I tell her what time to put.',
  'two-names': 'My hands are clean. First morning in a week.',
  'ray-too-many-loops': 'Shaw: Sit down, son. We’ve got all the time in the world.',
  'strangers-grave': 'I put them down anyway. He was somebody’s brother.',
  'the-ferry': 'I keep paying for the stone. It’s the least I can do for whoever’s under it.',
  'called-in': 'I write to you every week. The letters come back unopened. I file them.',
  'new-books': 'I find your line. “D.M., passage and keep.” I raise it to twenty.',
  'he-walks-in': 'Six o’clock. I don’t go to prayers. I don’t need to.',
  'nora-too-many-loops': 'Deacon: Go home and sleep, child. The books will keep.',
  cleared: 'I walk past the Courier on the way to nowhere. The bench is still there. Somebody else is asleep on it.',
  stopped: 'The bell goes at six. I count it. It doesn’t come round again.',
  'the-last-note': 'Six o’clock. I reach for the pencil to make a mark. I put it down.',
  'took-the-fall': 'Nobody comes. Nobody was ever going to. That’s what a nobody’s for.',
  'john-too-many-loops': 'Sergeant: Rise and shine, John Doe. Ten o’clock.',
  'stay-granted': 'The Courier runs it on page six. Three-Years Pruitt wins one.',
  'out-of-turn': 'They take my name off the door. I keep the door.',
  'on-retainer': 'Crane’s confession is safe with me. Everyone’s is. That’s what I’m for now.',
  'the-friends-name': 'He comes through. I don’t look at him properly. I’m not ready. I hold out my hand anyway.',
  'pruitt-too-many-loops': 'I promise. I always promise.',
  confession: 'Tomorrow there will be a tomorrow.',
  'half-truth': 'My watch says ten o’clock. It’s starting to rain.',
  silenced: 'I wait for the sky. It doesn’t come. The water under the pier stays black, and the telephone doesn’t ring.',
  burned: 'That’s what I wanted. I keep saying so.',
  'new-fixer': 'There’s a man up in the Hills who does fine work with a knife and a pot of gum. I’ll have something for him by the end of the week.',
  'silent-dawn': 'The telephone doesn’t ring. It doesn’t ring the next night either. Nobody calls me Walter.',
  'too-late': 'Vivian is there by a quarter past. She hears the sentence. She nods once. It’s what she asked for, and it’s fifteen minutes late.',
  erased: '*There is a hole in the photograph where a man was.',
  'too-many-loops': 'He means it kindly. That’s the part I can’t get past.',
};

// One world (cross-links D): each true ending gets one frame, before the governor's call, with another hero in the background.
for (const [id, g] of Object.entries(ENDING_GLIMPSE)) {
  const f = FRAMES[id as EndingId];
  f.splice(f.length - 2, 0, { at: g.at, look: 'grayscale(1) brightness(.7)', line: g.line });
}

function framesFor(id: EndingId, how: 'hang' | 'walk' | undefined): Frame[] {
  const f = FRAMES[id].map((x) => ({ ...x }));
  if (id === 'silent-dawn') {
    f[0]!.line = how === 'hang' ? 'I put the receiver back on its hook while it’s still talking.' : 'I had the word in my hand, and I put it down.';
    if (how !== 'hang') { f[0]!.at = 'precinct'; f[0]!.on = []; }
  }
  return f;
}
/** An ending's photo for the ENDINGS gallery, filling its box (a Kessler blob, or a cell of the other heroes' sheet). */
export const endingPhoto = (id: EndingId): string => `<span style="position:absolute;inset:0;overflow:hidden;background:#111">${pic('photo', id).replace('left:0;top:50%;width:100%;aspect-ratio:940/704;translate:0 -50%;', 'left:50%;top:50%;height:100%;aspect-ratio:940/704;translate:-50% -50%;')}</span>`;
export const endingName = (id: EndingId): string => NAME[id];
/** How many frames an ending has, the photo included. */
export const endingLength = (id: EndingId): number => FRAMES[id].length + 1;

// Each ending's own frame pictures (one atlas per hero, cells 560x420, 6 across; tools/art/endings/frames/build.py).
// Public-domain photos from Wikimedia Commons; no picture is shared with another ending. Endings without an entry still use P/KIT.
// A cross-link glimpse frame has its own cell too (the cell listed second from last before the call).
const FRAME_ART: Partial<Record<EndingId, [atlas: string, cells: number[]]>> = {
  'stay-granted': ['game/pruitt/end-frames.webp', [0, 1, 2, 3]], 'out-of-turn': ['game/pruitt/end-frames.webp', [4, 5, 6, 7, 8]],
  'on-retainer': ['game/pruitt/end-frames.webp', [9, 10, 11, 12]], 'the-friends-name': ['game/pruitt/end-frames.webp', [13, 14, 15, 16, 22, 17, 18]],
  'pruitt-too-many-loops': ['game/pruitt/end-frames.webp', [19, 20, 21]],
  cleared: ['game/john/end-frames.webp', [0, 1, 2, 3]], stopped: ['game/john/end-frames.webp', [4, 5, 6, 7]],
  'the-last-note': ['game/john/end-frames.webp', [8, 9, 10, 11, 21, 12, 13]], 'took-the-fall': ['game/john/end-frames.webp', [14, 15, 16, 17]],
  'john-too-many-loops': ['game/john/end-frames.webp', [18, 19, 20]],
  'strangers-grave': ['game/nora/end-frames.webp', [0, 1, 2]], 'the-ferry': ['game/nora/end-frames.webp', [3, 4, 5, 6]], 'called-in': ['game/nora/end-frames.webp', [7, 8, 9, 10]],
  'new-books': ['game/nora/end-frames.webp', [11, 12, 13, 14]], 'he-walks-in': ['game/nora/end-frames.webp', [15, 16, 17, 18, 24, 19, 20]], 'nora-too-many-loops': ['game/nora/end-frames.webp', [21, 22, 23]],
  'wrong-man': ['game/ray/end-frames.webp', [0, 1, 2, 3]], 'fathers-name': ['game/ray/end-frames.webp', [4, 5, 6, 7]], 'like-father': ['game/ray/end-frames.webp', [8, 9, 10, 11]],
  'two-names': ['game/ray/end-frames.webp', [12, 13, 14, 15, 22, 16, 17]], 'ray-too-many-loops': ['game/ray/end-frames.webp', [18, 19, 20, 21]],
  confession: ['game/kessler/end-frames.webp', [0, 1, 2, 3, 4, 5]], 'half-truth': ['game/kessler/end-frames.webp', [6, 7, 8, 9]], silenced: ['game/kessler/end-frames.webp', [10, 11, 12]],
  burned: ['game/kessler/end-frames.webp', [13, 14, 15, 16]], 'new-fixer': ['game/kessler/end-frames.webp', [17, 18, 19]], 'silent-dawn': ['game/kessler/end-frames.webp', [20, 21, 22]],
  'too-late': ['game/kessler/end-frames.webp', [23, 24, 25, 26]], erased: ['game/kessler/end-frames.webp', [27, 28]], 'too-many-loops': ['game/kessler/end-frames.webp', [29, 30, 31, 32]],
};
// Silent dawn's first frame changes when he walks in instead of hanging up (framesFor): that version has its own cell.
const FRAME_ALT: Partial<Record<EndingId, number>> = { 'silent-dawn': 33 };
const FRAME_ROWS: Record<string, number> = { 'game/endings/frames-a.webp': 8, 'game/endings/frames-b.webp': 9, 'game/kessler/end-frames.webp': 6 };
// The four other heroes' atlases are stacked two to a file for the game link's file cap (tools/art/endings/frames/pack.py).
const FRAME_PACK: Record<string, [string, number]> = {
  'game/pruitt/end-frames.webp': ['game/endings/frames-a.webp', 0], 'game/john/end-frames.webp': ['game/endings/frames-a.webp', 24],
  'game/ray/end-frames.webp': ['game/endings/frames-b.webp', 0], 'game/nora/end-frames.webp': ['game/endings/frames-b.webp', 24],
};
const framePic = (id: EndingId, k: number, look: string, alt = false): string | null => {
  const a = FRAME_ART[id], cell = alt ? FRAME_ALT[id] : a?.[1][k];
  if (!a || cell === undefined) return null;
  const [file, off] = FRAME_PACK[a[0]] ?? [a[0], 0], c = cell + off;
  const rows = FRAME_ROWS[file] ?? 4, col = c % 6, row = Math.floor(c / 6);
  return `<i style="position:absolute;left:0;top:50%;width:100%;aspect-ratio:4/3;translate:0 -50%;background:url(${file}) ${col * 20}% ${rows > 1 ? (row * 100) / (rows - 1) : 0}% / 600% ${rows * 100}% no-repeat;filter:${look}"></i>`;
};
const thing = ([w, css]: Thing): string => `<img src="${KIT[w]}" alt="" style="position:absolute;${css};filter:grayscale(1)${w === 'phone' ? ';box-shadow:0 8px 16px #000' : ''}">`;
/** One cell of the sheet, cropped like object-fit: cover (the cell keeps its shape and is centred). */
const sheetPic = (id: EndingId): string => {
  const k = CELL.indexOf(id), col = k % 6, row = Math.floor(k / 6);
  return `<i role="img" aria-label="The ${NAME[id].toLowerCase()} ending photo" style="position:absolute;left:0;top:50%;width:100%;aspect-ratio:940/704;translate:0 -50%;` +
    `background:url(${B(SHEET)}) ${col * 20}% ${(row * 100) / 3}% / 600% 400% no-repeat"></i>`;
};
/** The black cat in the film strip of the three endings it leads to (Dec 17): by the fire, on the Deacon's desk, on
 *  the phone booth's roof. Never named. Sized in % of the frame, so it fits the small strip and the big frame alike. */
const CAMEO: Partial<Record<EndingId, [number, string, CatPose]>> = {
  burned: [1, 'right:6%;bottom:4%;width:12%', 'side'], 'new-fixer': [1, 'left:5%;bottom:6%;width:12%', 'front'], 'silent-dawn': [0, 'left:63%;top:6%;width:10%', 'back'],
};
const cameo = (id: EndingId, k: number): string => (CAMEO[id]?.[0] === k ? `<span style="position:absolute;z-index:2;${CAMEO[id]![1]}">${catHtml('end-cat', CAMEO[id]![2])}</span>` : '');
const pic = (f: Frame | 'photo', id: EndingId, k = -1): string => cameo(id, k) + (f === 'photo'
  ? (PHOTO[id] ? `<img src="${B(PHOTO[id]!)}" alt="The ${NAME[id].toLowerCase()} ending photo" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : sheetPic(id))
  : framePic(id, k, f.look ?? DIM, id === 'silent-dawn' && k === 0 && f.at === 'precinct') ?? `<img src="${P[f.at]}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${f.look ?? DIM}">${(f.on ?? []).map(thing).join('')}`);

/** The ending on screen at frame `at` (0 = the first frame; the last is the photo). */
export function endingHtml(id: EndingId, how: 'hang' | 'walk' | undefined, at: number): string {
  const fr = framesFor(id, how), all: (Frame | 'photo')[] = [...fr, 'photo'], i = Math.min(at, all.length - 1), last = i === all.length - 1;
  const x0 = 640 - 93 - i * 200; // the current frame sits in the middle of the strip
  const strip = '<div class="e-strip"><i class="e-holes"></i><i class="e-holes b"></i>' +
    `<div class="e-roll" style="translate:${x0}px 0">${all.map((f, k) => `<div class="e-fr${k === i ? ' now' : k < i ? ' past' : ''}" style="left:${k * 200}px">${pic(f, id, k)}</div><span class="e-no" style="left:${k * 200}px">${k + 14}A</span>`).join('')}</div></div>`;
  const line = last ? LAST[id] : (all[i] as Frame).line, stage = line.startsWith('*');
  const m = /^(Shaw|Deacon|Sergeant): (.*)$/.exec(line);
  const text = stage ? `<p class="e-line e-stage">${esc(line.slice(1))}</p>`
    : m ? `<p class="e-line"><b>${m[1]}:</b> ${typedHtml(m[2]!, 'them')}</p>` : `<p class="e-line">${typedHtml(line)}</p>`;
  return `<div class="screen ending e-${id}" data-act="e-next">${strip}` +
    `<div class="e-big${last ? ' photo' : ''}" data-k="${i}">${pic(all[i]!, id, i)}<i class="e-vig"></i></div>${text}` +
    `<div class="e-side">KODAK SAFETY FILM  ${i + 1} OF ${all.length}</div>` +
    (last ? `${VOICE[id] ? `<p class="e-voice">${esc(VOICE[id]!)}</p>` : ''}${UNDER[id] ? `<p class="e-voice e-under">${esc(UNDER[id]!)}</p>` : ''}<div class="e-stamp"><i>[${NAME[id]}]</i></div>` +
      '<div class="e-end"><span class="btnwrap"><button class="pbtn big" data-act="e-end">THE END</button></span></div>' : '') + '</div>';
}
