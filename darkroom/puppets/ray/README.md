# Ray Doyle's puppet

Kessler's rig (same joints and CSS moves, `.rig-kessler`), with new pieces: a kid in his father's too-big grey suit, no hat, eyes in shadow.

- Head and jacket: Adobe Stock 1173601708 (teenage boy in a grey suit). Legs and sleeves: Adobe Stock 1020500156 (man in a grey suit). Fists are Kessler's.
- Cut with the Kessler kit: copy `puppets/kessler` somewhere, append this folder's `rig.py` tail (the "Ray Doyle" block) to its `scripts/rig.py`, put the two Adobe cut-outs in `sources/cutouts/` as named in rig.py, run `python3 scripts/make_pieces.py head coat thighF shinF thighB shinB upperF foreF upperB foreB`.
- Pieces live in `art/game/ray/pz/`; `game/src/ui/ray-set.ts` is Kessler's set markup with these pieces swapped in and the hat, coat tails, shirt, lighter, matchbook and smoke taken out.
