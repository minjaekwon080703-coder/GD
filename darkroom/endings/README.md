# Ending photos

Kessler's closing photo for each of the nine endings (see docs/Look.md, "Characters: faces and eyes").

- `src/` the photos generated in Figma (file "Darkroom ending photos"), one fictional man throughout
- `print_endings.py` prints them in the handled-paper halftone finish:
  `python3 print_endings.py src out <fonts dir> [names...]`
  The fonts dir needs `Top Secret.ttf` and `28 Days Later.ttf` (not in the repo; 28 Days Later came with no license file).
- `out/` the printed photos (WebP with transparency)
- `build_board.py` writes the "Endings" board for the Darkroom Design canvas
