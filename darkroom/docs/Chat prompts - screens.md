# Darkroom: chat prompt (screen design)

One ready-to-paste prompt for a side chat in the GD project, written December 7, 2026. It starts a fresh chat; paste it as the first message.

## Screen design discussion

```
Darkroom screens. Let's talk through the screens of Darkroom (the time-loop noir deckbuilder in this project) that aren't designed yet, one at a time, then build each one as a board once we agree on it.

Read first: time-loop-noir/Look.md (all of it: color scheme, Look, fonts by tier, Fight screen, Interrogation screen: first person, Night map screen, Flashback scene, Contact sheets, Known risks, Open), Gameplay.md (stops and what each does, fights, interrogations, Heat, hidden Guilt, the Flashback, the Solve), Night map layout.md (the stops and their weights), Card pool.md, Contact sheets.md and Writing.md (the voice, the endings). Then open the live canvas.json of the Design canvas "Darkroom" (https://claude.ai/artifact/GKh7s5t2bW89tGqSUWkji8) and look at the boards that exist, so new screens match them.

Already designed, so don't redo them: title screen, card template and card art, street fight screen, night map, Flashback scene, contact sheets, endings. The first-person interrogation screen is decided in Look.md but has no board; it gets built in Claude Code, so only touch it if I ask.

Screens still to design, in the order I'd like to discuss them (change the order if you see a better one, and say why):
1. Stop screens. What you see when Kessler arrives at each kind of stop and uses it: pawn shop, all-night diner, chapel, doctor's back room, boxing gym, darkroom, evidence room, quiet booth. Start with what they have in common (a shared layout and the same pieces, so eight screens aren't eight designs), then what makes each one its own place. Check each against what it does in Gameplay.md.
2. Backdrops: the street fight places (the waterfront, an alley, a bar, the hill street, the docks at night) and the interrogation rooms and bars (Moreau's studio, the hotel bar, the Courier building, the jazz club, the chapel, the pub). Photo strips on black card, as the title screen and fight boards do it.
3. The reward screen after a fight or interrogation: picking a card, skipping, and what an upgrade looks like when offered.
4. The deck screen and the case board (clues, lies, the deduction, the white string). Both are menu items already.
5. The voice's call: the phone booth and the start-of-loop call. The only white text in the game.
6. The loop reset and dawn: a knockout, running out of time, 6:00, the rewind like a film reel, the loop title card.
7. Pause, settings and the Endings gallery.
8. The final fight against his old self, if there's anything beyond the existing fight screen.

For each screen: start with what the player has to do there and see there (the pieces, in plain words), then give me two or three layouts as lettered options with your pick marked and a line on why, and a rough sketch in text when the layout is the point. I answer like "1. a 2. b", or in my own words. Push back if my answer breaks a rule in Look.md. Don't decide the layouts or the look yourself. Once a screen's layout is settled, build it as a board Screen-<name>.dc.html in a new Screens row on the Design canvas, desktop 16:9, in Play mode so I can click through it.

Rules that apply to every screen: black base, greys, red only for corruption (lies, damage, the safelight); white only for clues, paths, the voice and redemption; bone only for the past; no character's eyes shown; everything is printed cut-outs on black card with handled-paper finish; one font per kind of text (and mind each font's missing characters); no drawn objects where a printed photo can go; Guilt is never printed. Never use native dropdown menus in any board: tabs and choices are paper strips. License free Adobe Stock assets without asking; ask before any paid one. If Stock licensing is blocked, say so and build from photos already licensed (listed in Look.md's Sources).

Save what we decide, in batches, to Look.md (a section per screen, the options not picked under Superseded), and any new mechanic the screen needs to Gameplay.md. Other chats edit these docs too, so re-read before each save and merge. Re-read the live canvas.json before every publish. Never put my name in anything. When a screen is done, sync it into the GD repo (branch darkroom: docs in darkroom/docs/, boards and images in darkroom/art/) and tell me, so Claude Code can pick it up.
```
