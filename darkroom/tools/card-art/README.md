# Card art kit

Builds the photo window for every card (`card-<name>.webp`, 352×248), as exported to `../../art/cards/`.

- `scripts/make_art.py` — the first 22 windows (starting deck and 16 newsprint street cards), made from the parts bin.
- `scripts/make_art2.py` — the other 67 (the rest of the reward pool, plus Wound and Doubt), made from the Stock photos in `stock/` and the parts bin.
- `scripts/make_art3.py` — Regret, Smoke and Envelope (92 windows in all), plus the paper pieces for the Flashback pin and scene, the night map's cash and the contact sheets' lens. Cut from photos already licensed and from `../../art/blobs`.
- `scripts/gen_boards.py`, `scripts/gen_artboard.py` — write the canvas boards "Card template: silver print and clock stamp" and "Card art: every card" (they read `ids.json` for the canvas image ids and write into a `board/` folder next to where they run).
- `parts/` — the parts bin: puppet pieces and earlier prints reused as cut-outs.
- `stock/` — the Adobe Stock free assets licensed for the cards on December 7, 2026 (numbers in `docs/Look.md`, Sources). Licensed to this account; not for reuse by anyone else.

Run from this folder with Python 3.10+ and `pip install pillow numpy`; output goes to `out/` (git-ignored). Print rules: two inks (near-black on light-grey paper), halftone dot or line screen, nothing lighter than light grey, red only for damage scraps and lies, no eyes.
