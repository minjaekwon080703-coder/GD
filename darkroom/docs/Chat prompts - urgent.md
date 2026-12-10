# Darkroom: chat prompts for work running alongside the Prototype 1 build

Two prompts to paste into new chats in the **GD** project while Claude Code builds Prototype 1 (one full loop). Each ends by saving to the project docs, so the build can pick the results up.

---

## 1. Gameplay gaps for the one-loop prototype

Let's fill the gameplay gaps in Darkroom, my time-loop noir deckbuilder, in this project (GD). Claude Code is building **Prototype 1 as one full loop** right now, so these answers are needed soon.

Read first: `time-loop-noir/Prototype 1 brief.md` (the new one-loop version), then `time-loop-noir/Gameplay.md` and `time-loop-noir/Card pool.md`.

The prototype is a whole night (10 pm to 6 am) on the night map with street fights, ambushes, Heat, cash, Moreau's interrogations on his schedule, and these stops: pub, chapel, doctor, gym, darkroom, Flashback, evidence room, quiet booth, pawn shop, diner. Then dawn starts the next loop. No mini bosses, no Shaw, no other main suspects, no dialogue.

Settle these, in this order (the brief has draft numbers for most; confirm or change them):
1. **The night map layout, row by row:** how many rows, where the three lanes (Docks, Downtown, Hills) merge or split, where Moreau's photo studio and the pub sit in their lanes, and the random-stop weights. Write it as a table the build can turn straight into a data file (row, lane, fixed stop or "random"), and keep spaces for the places that come later (hotel bar, Courier building, jazz club, waterfront, precinct, the scene).
2. **The Flashback stop:** its numbers (draft 20 minutes, +1 hidden Guilt for +1 max Nerve) and where it sits on the map (fixed or random).
3. **Stop effects the brief marks as draft:** the chapel (remove a card, Guilt −1?), the doctor (remove every Wound?), the pub's gossip (Moreau's first two moves shown?), the pub card game's silver-print chance (draft 10%), the quiet booth's tip at Heat 0, the informant's tip, and how many upgrades a gym or darkroom visit gives.
4. **Street fight groups:** the odds of each enemy type when you walk into a street fight (draft: dock thug 30%, hired muscle 15%, pickpocket 15%, knife man 15%, crooked cop 10%, corner boys 15%), and whether that changes after 1:00 or with Heat.
5. **The loop 3 and loop 5 moves** for each regular street enemy and for Moreau (the prototype has no loop limit, so players will reach them).
6. **The item and keepsake effects still marked draft** in Gameplay.md (coffee, cab fare, the late edition, bandage).

Work style: ask decisions as lettered multiple-choice questions with your pick marked; I answer like "1. a 2. b". Save decisions to Gameplay.md (and the brief's draft numbers to Prototype 1 brief.md) in batches. Another chat may edit these docs at the same time, so re-read before each save and merge rather than overwrite. When the layout is decided, also write it as `time-loop-noir/Night map layout.md`.

---

## 2. Card art and the card template

Let's finish Darkroom's cards in the Design canvas, in this project (GD). Claude Code is building Prototype 1 (one full loop) with the real art where it exists, and the cards are the biggest gap.

Read first: `time-loop-noir/Look.md` (the Card template section, the color scheme, the collage and handled-paper rules) and `time-loop-noir/Card pool.md` (the card fields and all 81 cards). The Design canvas is "Darkroom": https://claude.ai/artifact/GKh7s5t2bW89tGqSUWkji8 (boards "Card template" and "Card template: shapes").

In this order:
1. **Silver print paper:** design the top-tier card paper. It must stay grey (no white, no shine that reads as white) and read as a step above photo paper.
2. **The time-cost clock stamp** beside the Nerve cost (for Pay in blood and Borrowed time). It must stay readable at hand size (about 140×210) and not read as the night clock's red "next hit" stamp.
3. **Update the "Card template" board** for the December 6 changes: type lines without DIRTY (Threaten is PRESSURE, Look the other way is CALM), the new costs (Grudge 4, Haymaker 5), a clock stamp sample and a silver-print sample.
4. **Card art for the starting deck and the reward pool,** starting with the 12-card starting deck, then the cards a first night is most likely to offer (the newsprint street cards). Every card gets its own small halftone photo collage in its window. Reuse the parts bin and the Stock photos already licensed where they fit (Look.md, Sources), and license free Adobe Stock photos for the rest.
5. Export the finished card art as images named by card (for example `card-jab.webp`), so the build can drop them in.

Work style: ask decisions as lettered multiple-choice questions with your pick marked; I answer like "1. a 2. b". Save decisions to Look.md in batches (re-read first: other chats edit it too). Publish the card boards on the "Darkroom" canvas; re-read the live canvas.json before every publish and merge, since other chats publish to it too.
