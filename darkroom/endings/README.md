# Ending photos

Kessler's closing collage for each of the nine endings (see docs/Look.md, "Characters: faces and eyes").

- `src/` the photos generated in Figma (file "Darkroom ending photos"), one fictional man throughout
- `cut/` the same photos with the background removed (rembg, model u2net_human_seg)
- `collage_endings.py` builds the collages: `python3 collage_endings.py [names...]` (writes `out/`)
  It needs a `fonts/` folder beside it with `Top Secret.ttf` and `28 Days Later.ttf` (not in the repo; 28 Days Later came with no license file).
- `print_endings.py` the first version (straight halftone prints); its helpers are reused by the collage script
- `out/` the finished collages (WebP with transparency)
- `build_board.py` writes the "Endings" board for the Darkroom Design canvas
