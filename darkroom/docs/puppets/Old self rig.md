# Kessler's old self: rig

The final boss, on two boards of the Design canvas "Darkroom" (Puppets row): **`Puppet-old-self.dc.html`** (the brawl, side-on) and **`Puppet-old-self-table.dc.html`** (the denial, front-facing and waist up, behind the table). Built December 7, 2026. No new photos: everything is cut from Kessler's own sources.

## Look
- **Print: pitch black, red and bone** (your call). Each piece is Kessler's normal print put through `sil.py`: solid black with a whisper of the old detail; **what used to be the light patches is printed as red halftone**; **bone torn borders** on the hat, head and hands; **a red cut edge** on every other piece.
- **His denial breaks in three stages** (your call): Kessler's own grey pieces are pasted over the black ones, a little crooked. Stage 1: hands, forearms and shins. Stage 2: coat, shirt, tails, upper arms and thighs (front: torso and upper arms). Stage 3: head and hat. The board's DENIAL BREAKS strip steps through them.
- **Backdrop:** the city strip (and the streetlamp, on the brawl board) tinted bone, with red tissue behind him.
- **The patchwork giant** (your call): halfway through the brawl he turns into a monster-like form. He hunches forward and swells (the whole figure 1.1×, the upper body another 1.12×, knees bent), and **four extra arms unfold from his shoulders**, copies of Kessler's two arms: two in the black print and two in Kessler's grey print, three behind the coat and one in front, each clawing on its own slow loop. The board's HALF GRIT strip turns it on and off. On the 960 px board he's only a little taller than the man, because a figure half again as tall doesn't fit; the fight screen has room to scale him up.
- **Dropped** (your call): a younger man cut from new photos. He stays Kessler's own silhouette.

## The brawl (side-on)
- **Rig:** Kessler's exact rig and cut list (see **Kessler rig.md**; kit in the GD repo under `darkroom/puppets/kessler/`), mirrored on the board with `scaleX(-1)` so he faces left. Same 21 joint groups, hinged tails, hand swap for the jab. The giant's pose is set with `transform` on the groups (the moves use `rotate` and `translate`), so every move still plays in giant form; the extra arms are groups x1 to x4 (upper, fore, hand). Fasteners added at the shoulders, elbows, wrists and knees.
- **Moves (stand-ins until the final fight has a move list):** Jab, Lean on him (his seams flash red), Take a hit (hat flies, red and bone scraps).

## The denial (front-facing, waist up)
Artboard 800 × 960. Photo → board: x = 400 + (px − 780) × 0.44, y = 120 + (py − 230) × 0.44, for Adobe Stock #143525437 (the front-on noir figure, 1569 × 2358 cut-out).

| Joint | Board point |
|---|---|
| Neck | (400, 458.8) |
| Left shoulder, elbow, wrist (viewer's left) | (210.8, 472), (172.1, 678.8), (286, 744) |
| Right shoulder, elbow, wrist | (580.4, 472), (622.2, 687.6), (514, 744) |
| Waist (body and arms pivot), hat | (400, 780), (400, 300) |

| Piece | Source | Fit (photo point → joint) |
|---|---|---|
| torso | #143525437, x 390–1210, y 850–1760 | (780, 900) and (780, 1700) by the mapping above |
| head (bone border, no dots) | #143525437, x 575–985, y 700–1050 | (780, 1000) → neck; (780, 750) by the mapping |
| hat (bone border) | #143525437, x 385–1140, y 215–760 | (405, 600) and (1125, 560) by the mapping |
| upperL / upperR | #143525437, the coat's sleeves, shoulder to elbow | shoulder → elbow, round caps at both |
| foreL / foreR | #143525437, elbow to cuff, **foreshortened** (width scale 1.5 and 1.45) | elbow → wrist on the table |
| handL / handR (bone border) | #356050861, the two fists (Kessler's fistB and jabF crops) | wrist → knuckles, 76 px inward |
| pointR (bone border) | #546611543, the pointing hand (Kessler's pointF crop) | wrist → fingertip; swapped in for Deny it |

- **Groups:** root → body (torso, head → hat) → the table strip → arms (ul → fl → hl; ur → fr → hr). Body and arms turn together about the waist; the table sits between them so the hands rest on it.
- **Moves (stand-ins):** Deny it (leans back, the right hand comes up and wags a finger, the head shakes), Lean in (he comes toward you: the whole puppet grows 9%), Take a hit (rocks back, the hat tips off, scraps).
- **Eyes:** the photo's face is in the brim's shadow already; only the beard catches light.

## Files
- Working files (this chat): `oldself/` holds a copy of Kessler's kit, `front/scripts/rig.py` (the table rig), `sil.py` (the black, red and bone print), `atlas.py` (packs a sheet), `build_old.py side|front` (the boards), `look_old.py` (local renders).
- **Two sheets per puppet** on the canvas: the black print and Kessler's grey print. Brawl: `/_blob/69e1e436cf35dcde7b85b7b9ba3d5c49` and `/_blob/e9a238c2d9965606eb9be9b02fa75c28`. Denial: `/_blob/d4c56af497417a4151c070242ae05f97` and `/_blob/d7172c2b6fc2ee963282fddb4bd14a29`. Each piece is a window onto its sheet (positions in `sil_atlas.json` / `out_atlas.json`).
