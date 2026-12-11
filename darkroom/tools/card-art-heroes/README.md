# Hero card pictures (Ray, Nora, John, Pruitt)

One atlas per hero in `../../art/game/cardart/<hero>.webp`, indexed by `../../game/src/data/card-art.gen.ts` (read by `heroArt()` in `game/src/ui/card.ts`).

- `subjects.py`: what each card's picture shows (the search used to find it; a number is a chosen Adobe Stock photo).
- `picks.txt`: card id and the Adobe Stock photo licensed for it (free tier, licensed to this account, December 2026).
- `fx.py`: the looks. Ray: halftone print (badge side) and pencil sketch (street side). Nora: the window photo (toned in CSS). John: pencil doodle, wobblier when drunk. Pruitt: grey exhibit photo. Sketches cut the subject out first with rembg (isnet-general-use).
- `build_art.py`: makes the tiles, packs the atlases and writes the index. Photos are read from /tmp/ca/stock/<id>.jpg (not kept in the repo).

Run with Python 3.10+, `pip install pillow numpy scipy "rembg[cpu]"`.
