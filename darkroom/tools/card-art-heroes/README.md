# Hero card pictures (Ray, Nora, John, Pruitt)

One atlas per hero in `../../art/game/cardart/<hero>.webp`, indexed by `../../game/src/data/card-art.gen.ts` (read by `heroArt()` in `game/src/ui/card.ts`).

- `subjects.py`: what each card's picture shows (the search used to find it; a number is a chosen Adobe Stock photo).
- `picks.txt`: card id and the Adobe Stock photo licensed for it (free tier, licensed to this account, December 2026).
- `fx.py`: the looks. Ray: halftone print (badge side) and pencil sketch (street side). Nora: the window photo (toned in CSS). John: pencil doodle, wobblier when drunk. Pruitt: grey exhibit photo. Sketches cut the subject out first with rembg (isnet-general-use).
- `build_art.py`: makes the tiles, packs the atlases and writes the index. Photos are read from /tmp/ca/stock/<id>.jpg (not kept in the repo).

Run with Python 3.10+, `pip install pillow numpy scipy "rembg[cpu]"`.

## Free-licence photos (Dec 11)

Adobe Stock stopped giving new licences, so most pictures come from Wikimedia Commons and Openverse (CC0, public domain, CC BY, CC BY-SA only).
- picks.txt: `card-id ov:<photo key>` points at a photo in /tmp/ca/ov/<key>.jpg (copies of the picked photos and all metadata are kept in the project files, darkroom/card-art/photos/). A bare number is an Adobe Stock id.
- `python3 build_art.py` builds the atlases; `python3 credits.py` writes CREDITS.md, sources.json and the HELP > CREDITS line (game/src/data/card-art-credits.gen.ts).
- With the dev server running (npx vite in game/), `node fit.cjs` measures every card and writes game/src/data/card-fit.gen.ts: how much to shrink each picture so it clears the card text (too cramped = small and faint).

## Combo cards (Dec 11)

The 24 combo cards got their pictures from Wikimedia Commons photos (fetched in a browser, metadata in `combo-photos.json`, picks and crops in `combo-picks.json`).
`python3 add_combo.py` (photos in /tmp/combo-photos/raw/) appends the 12 hero tiles under the existing atlases (their old source photos are not kept, so the atlases are not rebuilt) and writes the 12 shared cards, in Kessler's silver-print look, as data URLs in `game/src/data/combo-art.gen.ts` (no new files for the game link). Run it on a clean checkout of the atlases and card-art.gen.ts. `credits.py` adds them to CREDITS.md. Photo copies: project files darkroom/combos/photos/.

## John's and Pruitt's build cards (Dec 22)

`python3 add_builds.py <photo folder>` appends 22 cards' tiles under the existing atlases (picks and crops are at the top of the script). The photos were already in the project: free Adobe Stock photos licensed for other art, and open-licence photos from other cards, redrawn in each man's own look. Copies: project files darkroom/hero-builds/photos/. Their rows in CREDITS.md and sources.json were added by hand, so add them to `credits.py` before running it again.

`python3 add_nora_ray.py <photo folder>` does the same for Nora's 9 and Ray's 8 build cards, in the same photo folder. Eleven photos are free Adobe Stock, six are open-licence photos from other cards.
