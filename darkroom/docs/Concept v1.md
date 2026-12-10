# Darkroom: concept v1

**Title: Darkroom.** No subtitle for now; revisit only if the game is ever published (a short horror game with the same name is already on Steam).

**Where things live:** this doc holds the overview and the case and story. **The look** (colors, collage, fonts, puppets and every screen) is in **Look.md**. **Gameplay systems** (deck, keepsakes, cards, fights, enemies, the night map, the clock, Heat, items and loop rules) are in **Gameplay.md**. The full card list is in **Card pool.md**, and the first build is in **Prototype 1 brief.md**.

## Cast
| Role | Name |
|---|---|
| The detective (private eye) | **Walt Kessler** |
| The innocent photographer, executed at 6:00 | **Sol Abrams** |
| The murdered editor | **Edmund Lark** |
| The newspaper (made up) | **The Bay Courier** |
| The editor's widow (holds the Motive) | **Vivian Lark** |
| The forger (holds the Means) | **Felix Moreau** |
| The Courier's new owner (holds the Opportunity) | **Lyle Whitcomb** |
| The mob boss (holds the negative) | **The Deacon** (real name Amos Reed), a churchgoing crime boss |
| The old police partner (middle boss; becomes aware of the loop) | **Mickey Shaw** |
| The hitman (tonight's victim) | **Silas Crane** |
| Mini boss: the Deacon's enforcer | **The Choirboy**, a Russian ex-boxer who is only ever called by that nickname |
| Mini boss: the dock gang boss | **Iron Mike Coyle** |
| Final boss | **Kessler's old self**, a collage of the man who made the forged photo |
| The random nobody | Picked at random each new game |

## Decided
- **Title:** **Darkroom**: the room where photos are developed, and where Kessler's forgery was made. **No subtitle for now**; revisit only if it's ever published.
- **Genre:** roguelike deckbuilder with Slay the Spire–style turn-based fights (enemies show their next move) and a huge combo ceiling.
- **Theme:** time loop + noir detective, with a street vibe and more action. A detective keeps reliving the night of a murder. At dawn the night resets, and the detective keeps only what he remembers.
- **Setting:** **San Francisco** in the 1940s (a real city): rain, fog, hills and docks.
- **Tone:** serious and moody.
- **Platform:** a **browser prototype first**; move to an engine later if it works.
- **First prototype:** **one street fight + one interrogation**, back to back, with **placeholder boxes** for art, **built in Claude Code** in its own project folder. Details in **Prototype 1 brief.md**.
- **Mystery structure:** start with **A** (the same case every loop), built so that **C** (the main case plus random side cases) can be added later.
  - Build suspects from reusable parts (lie types; clue tags such as Motive, Means and Opportunity), even for the hand-written main-case characters.
  - Leave side-event spots on the night map (a witness, a stray clue). They become side cases later.
  - **Side cases are small cases inside the main run** (decided December 10, 2026): the witness and stray-clue spots on the night map grow into **small mysteries solved across loops**, paying **cash or keepsakes**. They sit beside the main case and never touch Kessler's guilt or the clue memories. Their shape and numbers are set in Gameplay.md (Side cases) when built.
  - Keep main-case memories separate from general loop rewards.
- **Design order:** inside-out (Turn → Encounter → Night → Loop → Case).
- **Docs:** gameplay lives in **Gameplay.md** and the look in **Look.md** (both moved out of this doc on December 6, 2026), cards in **Card pool.md**, the first build in **Prototype 1 brief.md**. Each character puppet's rig spec and cut list lives in **time-loop-noir/puppets/** (see Character art pipeline in Look.md).

### Case: the story
- **The old crime:** years ago, **Edmund Lark**, crusading editor of **The Bay Courier**, was murdered.
- **Kessler's sin:** he sold out Lark, then framed the Courier's photographer **Sol Abrams** with a **forged cut-and-paste photo**. The game's collage art echoes his crime. **The original negative still exists.**
- **Sol Abrams** is innocent and is **executed at 6:00 tonight**. Every loop resets at that exact minute (hint: a radio somewhere mentions it). The 6:00 time is **creative license**: real 1940s executions weren't at dawn (Sing Sing usually held them around 11 on Thursday nights; San Quentin's first gas executions were at 10:00 a.m.).
- **Tonight's victim:** **Silas Crane**, the hitman who actually killed Lark. He's dying and ready to confess, and he's murdered tonight before he can, **on the waterfront**, behind Iron Mike Coyle's dock gang.
- **Crane dies at 3:15 AM**, the **time stamped on the forged photo**: the fake time that convicted Abrams. The lie Kessler told in court comes back every night.
- **Tonight's killer is a random nobody** (for example, a drunk at a bar, a gang member in a bad mood, a corrupt cop looking to let off rage). **Which nobody is picked at random for each new game.** Within a game it's the **same nobody, at the same time and place, every loop**, until a warning (a wrong accusation). Then a different nobody kills at a different time or place. The killer was never the point.
- **The client:** an untraceable **"something greater."** A voice nobody can trace hires Kessler; the game hints at God or fate and never confirms it. It keeps him in the loop to make him feel guilt and redeem himself.
- **Mickey Shaw becomes aware of the loop.** He grows stronger every loop because he's slowly starting to remember. He's the "someone else" who learns to use the loop in the bad ending.
- **Unreliable narrator:** Kessler is in denial and hides his sin even from the player, who learns it piece by piece:
  - **The collage lies:** early scenes show the forged version of events; the real negative image appears later.
  - **Narration vs picture:** his narration says one thing while the photo shows another.
  - **Missing pieces:** torn-out gaps in the collage fill in as you learn the truth.
  - **Suspects call it out:** suspects contradict his version, and he brushes them off.

### Case: suspects
The three clue tags (**Motive, Means, Opportunity**) are **Kessler's own**. Three suspects each hold one, the fourth holds the hard proof (the negative), and the fifth is the middle boss.

| Suspect | Piece of his past | Where they are tonight (draft; each follows a 2–3 place schedule) | Interrogation style (draft) |
|---|---|---|---|
| **Vivian Lark** (the widow) | **Motive:** Lark's last unfinished story was about Kessler's corruption | Hotel bar, alone | Cold, quiet grief. Rarely lies; stalls and pushes back with guilt (her moves add hidden Guilt) |
| **Felix Moreau** (the forger) | **Means:** helped make the cut-and-paste photo and still has the paste-up | His photo studio, developing late | Nervous and over-precise. Lots of small lies; cracks fast under evidence |
| **Lyle Whitcomb** (the Courier's new owner) | **Opportunity:** paid for the hit, and knows Kessler told Crane where Lark would be | The Courier building, presses rolling the late edition | Smooth. Lawyer threats (a countdown) and bribes that tempt you into dirty cards |
| **The Deacon** (Amos Reed, mob boss) | **The original negative:** kept it all these years as leverage over Kessler | Jazz club back room, behind the Choirboy | Half fight, half talk: bodyguards join in, so you need street cards at the table |
| **Mickey Shaw** (old police partner, middle boss) | Helped bury the case years ago; nervous that Kessler is digging it up | **After 3:15** (he never blocks the save). Early loops: right after you catch the nobody, to close the case fast ("case closed, go home"). Late loops: he tries to **stop your confession**, because it would expose him too | **A street brawl in the rain.** He knows all your moves (how: see Gameplay.md). Beating him the first time opens stage 2. **He returns every loop, stronger each time** |
| *The random nobody* | Nothing about the past | Wherever Crane dies | A light, street-thug-level interrogation |

### Case: the Solve arc (three stages)
1. **Catch the nobody:** you catch the random killer at 3:15. It's an anticlimax. Then **Mickey Shaw** tries to shut the case down, and you fight him in a street brawl (the middle boss). Beating him opens stage 2.
2. **The old case:** the suspects each hold a piece of Kessler's past. After confusion and thought, he realizes the killer was never the point: the voice was leading him to his own past.
3. **Accuse yourself (the main one):** make the accusation on the case board with all three clues, save Crane before 3:15, then, after 3:15, get past a stronger Shaw who tries to stop your confession, and turn yourself in. That starts the final fight against his old self.

### Case: the final fight (Kessler's old self)
The boss is a collage of the man Kessler used to be, the one who made the forged photo.
| Phase | How it plays |
|---|---|
| **1. Denial** (interrogation) | His moves are **the lies Kessler told the player all game** ("I was never there," "Abrams had it coming"). You counter them with your Motive, Means and Opportunity memories. Break his composure to move on |
| **2. Anger** (brawl) | He fights the way Kessler used to. This phase tests the street side of your mixed deck |
| **3. The choice** | When he's broken, a **Confess** card appears in your hand. **Playing it is your choice.** Not playing it means walking away |

- **Guilt:** **every Dirty card you played that night joins his deck as an attack.** A dirty night makes a nasty boss.
- **The negative is a weapon:** once you've taken the original negative from the Deacon (instead of burning it), **it stays with you as a memory card in every later loop**, and it's a huge card in this fight.
- **The arena is the forged photo** (decided December 10, 2026): the fight's backdrop is the forgery itself. Each hit (Composure in Denial, his health in Anger) **tears a piece off**, and the real image from the negative shows through as his denial breaks. Look only; no rules change.
- **Normal clock** (decided December 10, 2026): turns cost 3 minutes as in any fight, and the fight runs close to 6:00, so arriving late is a real risk.
- **The negative's logic:** physical things reset at dawn, so the memory card stands for Kessler remembering every detail of the real image. Burning it (Burned) still means taking the physical negative from the Deacon that night.
- **Losing** (he beats you, or the clock runs out) leads to **Erased**.
- **Walking away** (not playing Confess): with Crane saved, it leads to **Half truth**; with Crane dead, it counts as **Silent dawn** (he turns his back on the voice).

### Case: rules
- **Accusing:** you need **all 3** clue memories (Kessler's own Motive, Means, Opportunity) to make an accusation (changed December 7, 2026; it was 2 of the 3). **You accuse on the case board** (see Gameplay.md, Case board and accusing): pin a photo in the WHO slot and tie all three clues to it with white string. **His own photo is the right answer**, and the accusation **opens the police precinct** (after 3:15), where he turns himself in.
- **His photo goes up before the accusation:** with two of the three clues, the WHO slot takes his photograph and the player pins it (Story.md, The turn); the accusation itself waits for the third.
- **Wrong accusation** (tying the three clues to anyone else's photo in the WHO slot): the killer changes. A different random person kills at a different time or place, guarded by a new random tough.
- **Loop limit:** about **7 loops** (about 5 hours) is both the target and a limit.
- **After the bad ending:** restart the case on the same save. The game remembers the failure: your ending gallery is kept, and the story notices the failed attempt (for example, new déjà-vu lines).

### Case: ending map (9 endings)
The final split is at 3:15: **do you save Silas Crane?**

| Path | Ending | Abrams at 6:00 | Kessler |
|---|---|---|---|
| Save him → then kill him yourself | **Silenced** | Executed | Free, but dawn never comes for him again |
| Save him → he confesses → you stay quiet, or you reach the final fight and don't play Confess | **Half truth** | Freed | Walks free, but the clock is still ticking: the loop isn't done with him |
| Save him → he confesses → you get past Shaw, beat your old self and play Confess (low Guilt) | **Confession** (hidden true ending) | Freed | Prison, but the night finally ends |
| He dies → get the negative from the Deacon and burn it | **Burned** | Executed | Free, with his secret kept |
| He dies → take the offer (only appears at the highest Guilt) | **The new fixer** | Executed | Takes Crane's place; becomes what he hunted |
| He dies → hang up on the voice's final call, or reach the final fight and don't play Confess | **Silent dawn** | Executed | The voice never calls again: free and completely alone |
| He dies → turn yourself in anyway, beat your old self and play Confess | **Too late** | Executed | Prison; without Crane's testimony, his confession can't save Abrams |
| Any turn-yourself-in path → you lose to your old self (likely at high Guilt) **or** the last loop ends at the highest Guilt with no other ending | **Erased** | Executed | The collage tears him out of the photo. Implied only; nothing is shown |
| Any path → past about 7 loops with no other ending (and Guilt not at its highest) | **Too many loops** (bad) | Executed | **Mickey Shaw** fully remembers and learns to use the loop |

**Handling Erased:** keep it implied and symbolic (he's torn out of the collage). Never show a method. Add a short content note at the start of the game.

**Every ending closes on a photo of Kessler** (see Characters: faces and eyes, in Look.md).

### Detective
- **Walt Kessler**, a private eye (he/him) with a dark past. **He is not a good man.** His personality shows through how he talks in interrogations and how he fights.
- **His sin:** see Case. He was partly responsible for Lark's murder and knowingly framed Abrams.
- **Other characters:** the suspended inspector, the framed suspect and a fourth (to draft) **unlock after your first solve**. Each plays Kessler's night through their own eyes, with their own story, goal, deck and room (decided December 10, 2026; see Gameplay.md). **Sol Abrams** gets a separate game of his own.
- **Why he's stuck in the loop (designer-only; the game only hints):** the "something greater" holds him in the night of the execution until he feels his guilt and redeems himself.

### Look
The look (the color scheme, faces and eyes, the collage and paper rules, fonts, the character art pipeline, Kessler's look and every screen) **moved to Look.md** on December 6, 2026.

## Drafts (not decided yet)

### Story tensions worth using
- **Kessler has a reason to let Crane die.** If Crane lives and confesses, Kessler is exposed too. Saving him is the redemptive choice, and the player has to choose it.
- **Shaw has the same reason to stop the confession.** Two men protecting the same lie: one learns to let go, the other learns to use the loop.
- One random nobody, and after a warning another random nobody: in this city, it's always somebody.
- Abrams's photos are the game's collage. Finding the original negative could be a big reveal.
- The Deacon is a churchgoing crime boss with an enforcer called the Choirboy: an ironic echo of the "something greater."
- The final boss throws the narrator's lies back at the player: the moment the unreliable narration pays off.
- Burning the negative (Burned) or keeping it as a weapon is a real choice: hide the truth, or use it against your old self.

### San Francisco notes
- The Bay Courier is made up, since Lark's murder is fiction.
- Possible map locations: the docks and waterfront, a hilltop street in the fog, a jazz club, a hotel bar, a pub, a chapel, a diner, Moreau's photo studio, the Courier building, a train or ferry terminal, rooftops.
- If the map includes real neighborhoods with strong cultural identities, avoid the old noir habit of using them as "exotic" backdrops or stereotypes.
- The skyline strip in the puppet mockup is a generic foggy city from Stock; swap in a San Francisco (or archive) photo when one turns up.
- The title screen's hills cut-out is a real San Francisco street (California Street with a cable car), but a modern photo: the towers are torn off, and the Bay Bridge in the newsprint photo opened in 1936, so it fits the 1940s.

## Known risks
Gameplay risks are in Gameplay.md.
- Replay drops once the main case is solved (C fixes this later).
- A needs a lot of writing.
- The solution is easy to spoil online.
- With a loop limit, many first-time players will reach the bad ending. That's fine if it feels like a real story ending and restarting the case is quick.
- "Something greater" can pull the grounded noir tone toward the supernatural. Keep it to hints only.
- A main character who is "rather bad" can push players away. Give them reasons to care: Abrams, the clock, a chance at redemption.
- With 9 endings, every branch needs its own writing and art. Keep endings short (a few collage panels each).
- Erased deals with a heavy theme. Keep it implied, never show a method, and add a content note.
- An unreliable narrator can feel like a cheat if the hints aren't fair. Every lie he tells should be catchable on a second look.
- 7 of the 9 endings execute Abrams. That fits the noir tone, but the two freeing endings should feel worth chasing.
- A real city means real places and history. Keep the crime, the paper and the people fictional, and check any real detail you show.
- Dirty cards joining the final boss's deck can make a high-Guilt run nearly unwinnable. That's intended to lead to Erased, but players should be able to read it coming.
- Noir is full of ethnic-stereotype heavies. Every side character, including the Choirboy, should be a full person.
- **Name clash:** a short horror game called **Darkroom**, about developing photographs, is already on Steam, and there are also games called "Dark Room" and "The Dark Room." Fine for a hobby game shared with friends; revisit a subtitle if it's ever published.

## Similar games
The Sexy Brutale, 12 Minutes (time-loop mysteries), Ace Attorney (catching contradictions), Outer Wilds (one mystery solved across loops), Hades (the model for C: a fixed story across random runs), Menace from the Deep (a comic-book noir, Lovecraftian roguelike deckbuilder; a style reference). Apart from Menace from the Deep, none of them is a Spire-style deckbuilder.

## Open
Gameplay work still open is listed in Gameplay.md.
- Sound and music

## Sources
- Sing Sing executions usually at 11 on Thursday nights: correctionhistory.org (Sing Sing, "The Electric Chair")
- San Quentin's first gas executions at 10:00 a.m. on December 2, 1938: oocities.org/princessdiisdead/gas.html
- Existing "Darkroom" game: store.steampowered.com/app/3832600; "Dark Room": store.steampowered.com/app/1240730; "The Dark Room": store.steampowered.com/app/918530
- Menace from the Deep (Flat Lab, November 11, 2024; Lovecraftian roguelike deckbuilder set in 1920s USA, tagged Comic Book and Noir): store.steampowered.com/app/2644610

## Superseded
- "Character notes (draft): give the Choirboy a life beyond big Russian muscle" → **closed: Story.md's true believer stands as is** (he really sings in the Deacon's choir, boxed for money to get out of somewhere worse, stays a Russian ex-boxer written as a full person) (December 10, 2026). Options not picked: never naming where he's from; a line of doubt about the Deacon if you beat him without a Dirty card.
- "Final fight extras (draft): the arena is the forged photo; clock pressure" → **both kept: the torn forgery as the backdrop (look only) and the normal 3-minute clock, with 6:00 leading to Erased** (December 10, 2026). Options not picked: the clock stopped once the fight starts; the clock only, with plain backdrops.
- "Structure C: the main case plus random side cases, added later" → **side cases are small cases inside the main run, grown from the witness and stray-clue spots, paying cash or keepsakes** (December 10, 2026). Options not picked: a separate after-solve mode of short generated cases (about 3 loops); both, in-run first.
Gameplay decisions that were replaced are listed in Gameplay.md.
- "The look in this doc" → moved to **Look.md** on December 6, 2026 (the color scheme, faces and eyes, the look, the character art pipeline, Kessler's look, the screens, and their drafts, risks, open items, sources and superseded notes), since the doc had grown too big to save in one piece. Option not picked: keeping one doc.
- "Gameplay sections in this doc" → moved to **Gameplay.md** on December 6, 2026 (starting deck, keepsakes, reward card pool, night map, turn and encounters, night, loop, and their drafts, risks, open items and superseded notes). Options not picked: keeping everything in one doc; moving only new gameplay work.
- "Working title: parked" → **Darkroom**. Earlier title ideas (Late Edition, Stop the Presses, Déjà Noir, Same Night, The Small Hours, Echo Street, Before the Ink Dries) were not picked.
- "Whether to add a subtitle" (options were 3:15, Noir, Safelight) → no subtitle for now; revisit only if published.
- "Private eye hired by the victim" → the client is now an untraceable "something greater"; tonight's victim is the hitman.
- "Wrong conviction (a mistake)" → he framed the photographer on purpose with a forged photo.
- "Loop reason: the client (victim) leading him to confess / the client relived the night" → replaced by the "something greater" holding him in the loop.
- "About 5 loops" → about 7 loops.
- "Endings: Solve, Save, and both = true" → replaced by the 9-ending map.
- "Ending: The negative" → cut.
- "A different random killer every loop" → the same nobody every loop until a warning; which nobody is random per new game.
- "Rainy 1940s city (unnamed)" → San Francisco.
- "Whether anyone else remembers the loops: a mystery" → Mickey Shaw becomes aware of the loop (still only revealed through hints and the bad ending).
- "Accusing needs at least 2 of the 3 clue memories (where you accuse: not said)" → **all 3, made on the case board**, with his photo in the WHO slot; the accusation opens the precinct; tying the clues to anyone else is the wrong accusation (December 7, 2026). His photo is still pinned at the second clue. Options not picked: accusing at the precinct stop, or with an ACCUSE strip anywhere; keeping 2 of 3; pinning his photo only at the third clue, or at the first; the accusation as a record only, or as what unlocks the Confess card; wrong accusations only in stage 1, or none at all.
- "Shaw shows up right after you catch the nobody, any time" → Shaw only shows up after 3:15, so he never blocks the save; in late loops he tries to stop your confession.
