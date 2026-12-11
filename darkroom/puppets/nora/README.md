# Nora Malone's puppet

Kessler's rig (same joints and CSS moves, `.rig-kessler`, plus `.is-nora`), with new pieces: a mourning black coat to mid-calf, black boots, a 1940s profile with the hat cut away, and a grey lace church scarf (mantilla) over her head and down her back.

- Body (coat, skirt tails, legs): Adobe Stock 313121087 (woman in a black coat). The background was keyed out against the grey backdrop, then `clean_body.py` paints out the gloved hands and loose hair. Head: Adobe Stock 310060381 (1940s woman in profile). Arms and fists are Kessler's.
- Cut with the Kessler kit: copy `puppets/kessler` somewhere, append this folder's `rig.py` to its `scripts/rig.py`, put the cut-outs in `sources/cutouts/` as named there, run `python3 clean_body.py`, then `python3 scripts/make_pieces.py head coat tailL1 tailL2 tailR1 tailR2 tailK1 tailK2 thighF shinF thighB shinB`, then `python3 scarf.py` (draws the lace and adds it to pieces.json; also writes a rest-pose check) and `python3 poses.py` (pose sheet).
- Copy the pieces to `art/game/nora/pz/` and `out/pieces.json` here, then from `darkroom/` run `node puppets/nora/make_set.mjs`. That writes `game/src/ui/nora-set.ts`: Kessler's set markup with these pieces swapped in, the hat slot holding the scarf, and the shirt, lighter, matchbook and smoke taken out.
