# John Doe's puppet

Kessler's rig (same joints and CSS moves, `.rig-kessler`, plus `.is-john`), with two new pieces: a bowed head in a tweed flat cap, and a short grey herringbone coat over a red jumper. No hat, shirt or coat tails: the coat is one piece and his legs show below it. Picked as draft A (Dec 11, 2026).

- Source: Adobe Stock 468714326 (man in a flat cap and tweed coat), background removed with rembg (isnet-general-use). Arms, fists and legs are Kessler's.
- Cut with the Kessler kit: copy `puppets/kessler` somewhere, append this folder's `rig.py` to its `scripts/rig.py`, put the cut-out in `sources/cutouts/` as named there, run `JOHN=A python3 scripts/make_pieces.py head coat`, and `JOHN=A python3 poses.py` for the pose sheet (`poses.png`).
- Copy `head.webp` and `coat.webp` to `art/game/john/pz/` and their entries to `pieces.json` here, then from `darkroom/` run `node puppets/john/make_set.mjs`. That writes `game/src/ui/john-set.ts`.
