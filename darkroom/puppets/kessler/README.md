# Darkroom puppet kit

Everything that built the board **Kessler: noir collage** (`project/Kessler-mix.dc.html`) on the Design canvas "Darkroom" (https://claude.ai/artifact/GKh7s5t2bW89tGqSUWkji8, artifact slug `7c15310a-48e7-4fbf-bd36-5e4f5a12f1e1`), as published on December 6, 2026, with Kessler's starting-deck moves (Keep cool, Matchbook, Déjà vu, Lean on him). `scripts/build_board.py` run on this kit reproduces the published board file byte for byte.

**Look rules have moved on since.** Concept v1.md (GD project) now asks for "handled paper": paper texture, torn outer edges, grey metal fasteners at every joint, and shadows that lift as pieces swing. This kit makes the board as it is today; none of those are in it yet.

## Folders

| Folder | What's in it |
|---|---|
| `scripts/` | The pipeline (below). Every path is relative to the kit folder; run the scripts from anywhere. |
| `rig/rig.json` | The rig as data: joints (name, parent, pivot), pieces (source, polygon, the two fit points, width scale, mirror, stretch, caps, border, z-order, placement, asset id), draw order, poses and prop points. Written by `export_rig.py` from `scripts/rig.py`, which is the source of truth. |
| `rig/assets.json` | Each piece's `/_blob/<id>` on the canvas artifact (and the two backdrop strips). |
| `sources/raw/` | The Adobe Stock downloads, named `AdobeStock_<number>.jpg`, and the Figma-generated Kessler photo. The city and streetlamp files are the raw photos the backdrop strips are cut from. |
| `sources/cutouts/` | The cut-outs after background removal, named `AdobeStock_<number>_<what>_cutout.png`: the files the pieces are actually cut from. `AdobeStock_1203325538_trench-coats.jpg` is the raw photo; the rig removes its white background itself. |
| `out/` | The printed pieces as uploaded (`.webp`, at 2x the board scale), `pieces.json` (where each sits on the 800 x 960 board, in board px), and the backdrop strips `bg_skyline.webp`, `bg_lamp.webp`. |
| `previews/` | Where `preview.py` writes its checks. |
| `build/` | The built board, `Kessler-mix.dc.html`. |

Python 3.10 or later with **Pillow, numpy and opencv-python** (`pip install pillow numpy opencv-python`; cv2 only does the stretch before the cut).

## Run order

```
cd "Darkroom puppet kit"
python3 scripts/grid.py <cut-out file> previews/grid.jpg [x0,y0,x1,y1] [max width]   # read photo coordinates
#   edit scripts/rig.py: joints, pieces, poses
python3 scripts/make_pieces.py                 # cut and print every piece
python3 scripts/make_pieces.py head hat        # or only the named pieces
python3 scripts/strips.py                      # backdrop strips (only if they change)
python3 scripts/preview.py                     # check the poses before publishing
python3 scripts/build_board.py [out.html]      # write the board
python3 scripts/export_rig.py                  # refresh rig/rig.json
```

| Script | Reads | Writes |
|---|---|---|
| `rig.py` | nothing (it's the spec) | imported by the others |
| `grid.py` | a cut-out in `sources/cutouts/` | a gridded JPEG (100 px lines, red every 500) for reading polygon and anchor points |
| `make_pieces.py [names]` | `rig.py`, `sources/cutouts/` | `out/<piece>.webp`, `out/pieces.json` (with names: only those pieces are re-cut; the rest keep their entries) |
| `strips.py` | `sources/raw/AdobeStock_265803726_city-fog.jpg`, `..._485109177_streetlamp.jpg` | `out/bg_skyline.webp`, `out/bg_lamp.webp`, `previews/chk_*.jpg` |
| `preview.py` | `rig.py`, `out/` | `previews/stand.jpg` (rest pose, full size), `previews/poses.jpg` (all poses, half size). Uses the same transforms as the CSS |
| `solve_pose.py` | `rig.py` | nothing: a small search used from Python to find arm angles that put a point (a fist, a lighter flame, a fingertip) on a target |
| `build_board.py [out]` | `rig.py`, `out/pieces.json`, `rig/assets.json`, `collage_helpers.py`, `fonts.py` | `build/Kessler-mix.dc.html` (or the path given) |
| `export_rig.py` | `rig.py`, `out/pieces.json`, `rig/assets.json` | `rig/rig.json` |
| `collage_helpers.py` | | torn edges, cut chips, blobs and tape as CSS clip-paths, and `gloom()`, the colour pass on the board's HTML |
| `fonts.py` | | the board's @font-face rules (font files are blobs already on the canvas) |

## Steps still done by hand (tools, not scripts)

1. **Stock search and licensing** (Adobe connector): `asset_search` with `entityScope: StockAsset`, `pricing: free`, then `asset_license_and_download_stock` (size 2400). Licensing an asset the account already owns costs nothing and just returns a fresh download URL (valid one hour). Fetching that URL with curl from the workspace is refused (403); save files with `asset_inline_preview` (size up to 4000), which writes the image to a local cache.
2. **Background removal**: `image_remove_background` on the download URL, then `asset_inline_preview` on its output to save the PNG with transparency into `sources/cutouts/`. It refuses some hosts (the AI-generated trench coats); for those, keep the raw JPEG and set `whitebg=True` on the piece, which thresholds a white background.
3. **Picking polygons and anchor points**: by eye, from `grid.py` images.
4. **Uploading pieces**: `upload_asset` to the canvas artifact, up to 10 files a call; copy each returned id into `rig/assets.json`. Re-upload every piece you re-cut, with its new `pieces.json` entry (the paper edge uses unseeded noise, so a re-cut piece moves by a pixel or so).
5. **Publishing**: `publish_files` with `mode: patch`, `base_version` = the live version, the file as `project/Kessler-mix.dc.html`. Other chats publish to the same canvas: on a conflict, send again on the live version, and never resend a file you didn't change. A new board also needs an entry in `project/canvas.json` (boards, order, a note): read the live file first and add to it.

## How a piece is cut (make_pieces.py)

1. Load the cut-out; `whitebg` thresholds a white background; `flip` mirrors; `flare` (knots of photo y and width scale) stretches it sideways before the cut, so the polygon, caps, hole and anchors are given in the unstretched photo and moved with it.
2. Mask = the polygon, plus round **caps** (circles at joints, so a turning piece never opens a gap), minus `hole`, times the photo's own transparency.
3. **Two-point fit**: photo point `a` goes to board point `a`, photo point `b` to board point `b` (a similarity transform: move, turn, scale), and `ws` scales the width across the a→b line. Pieces are rendered at 2x (SS = 2) with 14 board px of padding.

## Print settings (make_pieces.py)

- Luminance: greyscale, median filter 7 px, Gaussian blur 2.2 px (at 2x), then light from the upper right: `L × (0.72 + 0.56 × (0.55x + 0.45(1 − y)))`, x and y from 0 to 1 across the piece.
- Brim shadow (`shade`, the head): `L × (0.36 + 0.58 × smoothstep((y − 0.3) / 0.55)) × (0.72 + 0.28x)`.
- **Posterize to four greys: 9, 42, 104, 172** (black, dark grey, mid grey, light grey; no white). Each piece's thresholds are percentiles of its own luminance: its `ink = (b, d, m)` gives b of the piece black, d dark grey, m mid grey, the rest light. Steps are soft over 3 grey levels.
- **Halftone only in the light patches**: on light-grey paper (172), dots of ink 30 on a 45° grid, cell 7 px at 2x (3.5 board px). Dot radius = `3.5 × sqrt(0.12 + 0.7 × (1 − u))` px at 2x, where u is how light the pixel is between the light threshold and the piece's 99.5th percentile, so darker light patches get bigger dots. `dots: False` keeps a piece's light flat (the face, so the cigarette and lip read cleanly).
- **Paper border** (`border: True`): the mask grown 7 px at 2x (about 3.5 board px) with a hand-cut edge (noise σ 70 blurred 3 px, added to the blurred grown mask at scale 2, offset −64, cut at 128, softened 0.7 px), filled light grey 188 minus 0–14 per piece (174–188). Other pieces get the same rough edge grown 2 px at 2x in dark grey 70.
- No grain on the pieces. **Board grain**: an SVG fractal-noise layer (base frequency 0.85, 2 octaves, desaturated) at opacity 0.16, overlay blend, plus a vignette (radial gradient to 66% black at the edges). Pieces cast a CSS drop shadow `0 3px 3px rgba(0,0,0,0.7)` (hat `0 7px 5px`, 0.9).
- **Colour pass** (`gloom()` in `collage_helpers.py`) on every colour in the board's HTML: greys become `18 + 0.8 × luminance` (no true black, no bright white); reds (r ≥ 150 and over twice g and b) are pulled halfway to grey and dimmed to 90%, with their alpha × 0.65. Bone paper (the matchbook) is swapped in after the pass so it stays bone.
- Backdrop strips (`strips.py`): ink 9 on paper 158, torn border grey 176; the city as halftone dots (cell 6), the lamp as a vertical line screen (cell 6).

## The rig

**Board** 800 x 960 px; the puppet sits at `SHIFT = 12` px from the left; rest pose standing, arms down, facing his right.

**Joints** (name, parent, pivot in board px):
root (none) 300,930 · torsoBack (root) 300,440 · tK1 (torsoBack) 312,430 · tK2 (tK1) 312,610 · legB (root) 276,455 · shinB (legB) 270,680 · legF (root) 326,455 · shinF (legF) 334,680 · torso (root) 300,440 · fu (torso) 434,262 · ff (fu) 424,408 · fh (ff) 418,541 · tL1 (torso) 274,432 · tL2 (tL1) 272,606 · tR1 (torso) 352,432 · tR2 (tR1) 355,606 · head (torso) 300,238 · hat (head) 303,144 · bu (torso) 166,256 · bf (bu) 178,404 · bh (bf) 184,539

- B = the near arm (viewer's left), F = the far arm (viewer's right); u/f/h = upper arm, forearm, hand.
- `torsoBack` copies the torso's motion but sits behind the legs, so the back of the coat (tK1, tK2) hangs behind them.
- Coat tails are hinged twice: at the belt (tL1, tR1, tK1) and at mid-thigh (tL2, tR2, tK2).

**Depth (draw order, back to front)**: tailK2, tailK1, thighB, shinB, thighF, shinF, upperF, foreF, fistF, pointF, jabF, tailR2, tailR1, tailL2, tailL1, shirt, coat, head, hat, upperB, foreB, fistB.
- Far arm behind the coat and chest, near arm in front of everything, so arms never cut through each other.
- Each lower tail piece sits under its upper piece, so the round hinge end stays hidden at rest.
- The front tails overlap at the front and cover the legs, so at rest they read as one coat.

**Which pieces get a paper border**: the ones that read as separate cut-out objects at the edge of the silhouette (**hat, head, every hand**: fistB, fistF, pointF, jabF) and the **front coat tails** (tailL1, tailL2, tailR1, tailR2). The body and limbs (coat top, shirt, sleeves, legs, back tail) get the thin dark cut edge, so the figure reads as one person.

**Other bits on the board**:
- Paper fasteners (`.brad`) at both elbows.
- **Damage scraps**: 10 torn red paper blobs at the head that fly out on TAKE A HIT. Each has its own direction and spin (`--dx`, `--dy`, `--r`) and an animation of 0.8 s.
- Props:
  - the lighter and its paper flame on the near hand;
  - the bone-paper matchbook on the far hand's fingers;
  - three tissue-paper smoke puffs at the cigarette tip.
  - Their points are `LIGHTER`, `FLAME`, `MATCHBOOK` and `CIG_TIP` in `rig.py`.

## How a move is added

1. **Pose** in `rig.py`: a dict of joint → degrees from rest, built on `STAND` (`MOVE = {**STAND, "torso": 10, "fu": -86, ...}`). Positive turns clockwise, like CSS: a hanging limb swings toward the viewer's left. A positive coat tail swings back, since he faces right. Child joints add to their parents.
2. **Arm angles**: when a hand has to land on something, use `solve_pose.search(base, ["bu","bf","bh"], [ranges], cost)`. The cost is the distance from `at(pose, "bh", point)` to the target, plus terms for hand direction and a low elbow (examples in this kit's history: KEEP puts the flame on `CIG_TIP`). Check with `preview.py`.
3. **Keyframes** in `build_board.py`: a dict of joint → frames `(percent, degrees, translate)`.
   - `two(joint, POSE, "22%", "60%")` goes rest → pose → hold → rest.
   - `swing(joint, POSE, in, peak, back)` gives a coat tail a lag, an overshoot and a fall back past rest.
   - Give the lower tail later percentages than the upper.
   - `root` takes a translate for lunges.
   - Add `("name", spec, "duration", "easing")` to the loop that writes the CSS. Each joint gets `.name .g-joint { animation: name-joint ... }`, which overrides that joint's idle animation while the move plays.
4. **Timings now**:
   - jab 0.75 s `cubic-bezier(.2,.8,.2,1)`
   - lean 2 s ease-in-out
   - hit 0.9 s `cubic-bezier(.2,.7,.3,1)`
   - keep 2.4 s ease-in-out
   - match 1.9 s ease-in-out
   - leanon 1.5 s `cubic-bezier(.3,.6,.3,1)`
   - Idle loops are 2.8–5 s, infinite.
5. **Hand swaps and props**: the three far-hand pieces carry `pf-fist`, `pf-point` and `pf-jab`; a move shows one and hides another with linear opacity keyframes of the same duration (for example `match-fist`, `match-point`). Props (`.prop`) are hidden by default and shown the same way. Lean on him animates every piece's drop shadow into a red edge.
6. **Button**: add `ctl("LABEL", "handler", seed, tilt, paper)` to `controls`. Add `handler: () => this.play('name', ms)` to `renderVals()`, with ms = the CSS duration + 60 ms. Add the move to the `ms` table in `dejavu`.
   - `play(name, ms, neg)` clears the class, sets it on the next frame (so a move can replay) and clears it after ms.
   - It remembers the last move in `this._last`.
   - Déjà vu calls `play(last, ms, true)`, which adds `neg`: `grayscale(1) invert(1) brightness(0.72)` plus a 4-step flicker. It stays in greys, so red never inverts into a new colour.
7. Add the move to `@media (prefers-reduced-motion)`.

## Sources (Adobe Stock free assets licensed to this account, December 2026)

| Number | What | Pieces |
|---|---|---|
| 143525437 | noir figure in fedora and trench coat | front coat tails |
| 491302742 | fedora | hat |
| 1203325538 | trench coats (AI-generated stock) | coat top, back tail |
| 536238946 | man in a suit, from behind | near upper arm |
| 496429896 | black long-sleeve shirt | near forearm |
| 356050861 | fist bump | near fist, jab fist |
| 274548635 | raised fist | far fist |
| 522054303 | leather coat | far upper arm |
| 546611543 | pinstripe sleeve, pointing hand | far forearm, pointing hand |
| 253014145 | walking man | near thigh |
| 237138073 | leaning legs | near shin |
| 815047120 | man with arms crossed | far thigh and shin (mirrored) |
| 265803726 | city skyline in fog | backdrop strip |
| 485109177 | streetlamp | backdrop strip |
| Figma generation | Kessler, the generated photo (December 2026) | face with cigarette (mirrored), shirt and tie |
