# Darkroom: chat prompts (next steps)

Two ready-to-paste prompts for side chats in the GD project, written December 6, 2026, after the gameplay-gaps and card-art chats finished. Each starts a fresh chat; paste it as the first message.

## 1. Puppets

```
Darkroom puppets. Build the next character puppets for Darkroom (the time-loop noir deckbuilder in this project) with the darkroom-puppet skill.

Read first: time-loop-noir/Look.md (the Look section and "Character art pipeline"), the three rig docs in time-loop-noir/puppets/ (Kessler, Dock heavy, Felix Moreau) as the pattern to follow, and Gameplay.md's "Street enemies", "Street enemy move lists" and "Suspect move lists" for who each character is and which moves they need.

Order (the prototype build needs the first group now; it uses placeholder silhouettes for them):
1. Street enemies: pickpocket, knife man, crooked cop, corner boys (three, can share parts), hired muscle, the Deacon's men (two). Reuse the dock heavy's and Kessler's parts where they fit (shared parts bin).
2. Bosses: Mickey Shaw, the Choirboy, Iron Mike Coyle and his dockhands.
3. Main suspects: Vivian Lark, Lyle Whitcomb, the Deacon.

For each one: an idle, one animation per move in their move list (a hit, a grab, a lie for suspects), and Take a hit. Opponents face left, toward Kessler. No eyes ever shown. Flat posterized greys, halftone only in light patches, handled-paper finish, grey fasteners at every joint, light-grey torn borders on outer pieces. Every generated person is fictional.

Publish each as a new board Puppet-<name>.dc.html in the Puppets row of the "Darkroom" Design canvas, and save its rig doc as time-loop-noir/puppets/<name> rig.md. License free Adobe Stock assets without asking; ask before any paid one. If Stock licensing is blocked, say so and build from the parts bin and photos already licensed.

Before you start, ask me (as lettered options with your pick marked, so I can answer like "1. a 2. b") how many joints each enemy needs, and anything else that changes the look. Don't decide those yourself. Never use native dropdown menus in any board. Never put my name in anything. When a group is done, tell me so the boards can be synced into the GD repo (branch darkroom, darkroom/art/).
```

## 2. Writing

```
Darkroom writing. Write the words for Darkroom (the time-loop noir deckbuilder in this project). Prototype 1 has no dialogue, so this is for the next build, after the one-loop prototype.

Read first: time-loop-noir/Concept v1.md (story, case, characters, endings, the voice), Gameplay.md (stops, fights, moves, memory cards, hidden Guilt, the Flashback), Look.md (fonts and their missing characters, white text for the voice, no eyes), Card pool.md (card names), and Night map layout.md.

What to write, in this order:
1. The voice: the client's calls at the start of each loop (a hint at the next step) and at phone booths. Cryptic, short, white text.
2. Kessler's narration: one line on entering each kind of stop, and short lines for winning, losing, knockouts and dawn. It gets crueler as hidden Guilt rises: write each line in three Guilt tiers (low, middle, high).
3. Interrogation lines for Felix Moreau first (one line per move in his move list, his lies word for word, cracking, asking for a lawyer, his loop 3 and loop 5 moves), then Vivian, Whitcomb, the Deacon and the random nobody.
4. Street enemy barks: one or two lines per move.
5. The Flashback scene for each loop (what Kessler relives of the forgery night, loop by loop).
6. The nine endings' closing text.

Tone: 1940s San Francisco noir, hard-boiled, spare; Kessler is an unreliable narrator who never says where the matchbook came from. Font limits: anything in Boston Traffic (buttons, stop names) has no colon, comma, apostrophe or parentheses; anything in 28 Days Later (names, headlines) is letters, digits and spaces only; long text is Courier Prime, so it can have any punctuation.

Write it into a new project doc, time-loop-noir/Writing.md, section by section, and show me each section as you finish it. Ask me questions as lettered options with your pick marked (I answer like "1. a 2. b"), especially on story calls the docs leave open. Don't decide those yourself. Never put my name in anything.
```

## 3. Loose ends: open decisions and small art gaps

```
Darkroom loose ends. Settle the open design questions for Darkroom (the time-loop noir deckbuilder in this project), then fill the small art gaps. None of this blocks Prototype 1 (the one-loop build), so nothing here should change the Prototype 1 brief.

Read first: Gameplay.md (Open, Known risks, "Enemies get stronger every loop", "Suspect move lists", "Loop 3 and loop 5 moves", "Night map"), Night map layout.md ("Reserved rows for later places"), Concept v1.md (the case, the final fight, the ending map), Look.md (color scheme, Card template, Night map screen, Drafts, Open), Contact sheets.md and Writing.md (Story calls).

Part 1: decisions. Ask me in batches, as lettered options with your pick marked (I answer like "1. a 2. b"). Don't decide these yourself.
1. Whether Guilt needs a way down, now that the chapel only removes cards and everyone passes the Flashback. Check it against the ending map: a fair amount of Nerve growth should still leave the clean endings reachable.
2. Whether the +10% per loop and the loop 3 and loop 5 moves also apply to the mini bosses (Iron Mike Coyle, the Choirboy) and the final boss.
3. The loop 3 and loop 5 moves for Vivian Lark, Lyle Whitcomb, the Deacon and the random nobody, in the same style as Moreau's.
4. Where the later story places sit on the night map (waterfront, hotel bar, Courier building, jazz club, police precinct, the fixed chapel): keep their reserved rows, or move to random rows each night like Moreau's studio and the pub.
Save each batch to Gameplay.md (and Night map layout.md for the map), with the options not picked under Superseded. Other chats edit these docs too, so re-read before each save and merge.

Part 2: art, on the Design canvas "Darkroom" (https://claude.ai/artifact/GKh7s5t2bW89tGqSUWkji8). Follow Look.md. Ask before anything that changes the look.
1. The Flashback stop: its pin on the night map (Look.md's draft idea is a bone-paper print, since it's the past) and its scene. Writing.md's story calls say each relive plays the next unseen beat of the forgery night.
2. The night map's cash scrap and deck envelope, which are still placeholders.
3. A loupe for the contact sheets (needs a photo).
4. Card art for Regret, Smoke and Envelope, exported like the others (the art window only, 352 by 248, card-<name>.webp).
5. Finish the Contact sheet to Proof sheet rename: Gameplay.md and Look.md still say Contact sheet for the card, and the art file needs re-exporting as card-proof-sheet.webp.
License free Adobe Stock assets without asking; ask before any paid one. If Stock licensing or downloads are blocked, say so and build from photos already licensed.

Re-read the live canvas.json before every publish and merge, since other chats publish to it. Never use native dropdown menus in any board. Never put my name in anything. When a part is done, sync it into the GD repo (branch darkroom: docs in darkroom/docs/, boards and images in darkroom/art/) and tell me.
```
