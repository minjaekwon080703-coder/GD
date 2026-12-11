# Harold Pruitt's puppet

Kessler's rig (same joints and CSS moves, `.rig-kessler`, plus `.is-pruitt`), with three new pieces: a heavy, balding head in round spectacles, a black pinstripe three-piece with a watch chain, and a bowler held low in the near hand. No hat on his head, no shirt or coat tails: the suit is one piece. Picked as draft A (Dec 11, 2026).

- Sources (Adobe Stock, licensed): head 227531059; suit and held bowler 368035865 (the hat on his head painted out). Backgrounds removed with rembg (isnet-general-use). Arms, fists and legs are Kessler's.
- Cut with the Kessler kit: copy `puppets/kessler` somewhere, append this folder's `rig.py` to its `scripts/rig.py`, put the cut-outs in `sources/cutouts/` as named there, run `PRUITT=A python3 scripts/make_pieces.py head coat hatHeld` (`poses.png` is the pose sheet).
- Copy `head.webp`, `coat.webp` and `hatHeld.webp` to `art/game/pruitt/pz/` and their entries to `pieces.json` here, then from `darkroom/` run `node puppets/pruitt/make_set.mjs`. That writes `game/src/ui/pruitt-set.ts`; the bowler goes into the near hand's group (`g-bh`), so it swings with the fist.
