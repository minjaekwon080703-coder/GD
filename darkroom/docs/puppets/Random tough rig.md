# The random tough: rig and cut list

The mini boss who guards the new spot after a warning moves the murder. A big man in a long black overcoat, fedora pulled low. 13 joints plus a hinged coat skirt (waist and mid-thigh). **Gameplay.md has no move list for him yet**, so Swing (`swing`) and Grab (`grab`) are stand-in moves beside Take a hit (`hit`).

- **Print:** the lighter print (December 7, 2026; `INKB=0.72` in `cut.py`): about a quarter less solid black than the first street enemies, so folds, lapels and texture show. Flat posterized greys 9 / 42 / 104 / 172, halftone dots only in the light patches, handled-paper finish, grey fasteners at every joint.
- **One sheet per puppet:** each puppet's pieces are packed into one image (`out_<member>/atlas.webp`, positions in `atlas.json`, made by `mkatlas.py`); the board shows each piece as a window onto the sheet. The sheet is printed at twice the board's size.
- **Photos:** pieces marked *user photo* are cut from photos found on Pinterest (backgrounds removed with rembg, small photos upscaled; `pins.py`, `autoseg.py`). **Private prototype only: swap them for licensed or generated photos before any release.** No head shows an eye: a `blackout` or `band` prints over them, or dark lenses cover them.
- **Cut coordinates** are computed from each cut-out's silhouette (`autoseg.py`: neck, torso band, sleeves, side-view leg) and live in the rig modules, in the GD chat's working files (to be synced to `darkroom/puppets/opponents/`). Board size 800 x 960 px.

## Board "The random tough" [MINI BOSS] [AFTER A WARNING] (`project/Puppet-random-tough.dc.html`)

Buttons: SWING (`swing`), GRAB (`grab`), TAKE A HIT (`hit`).

### `tough`: height scale 1.1, layer offset 20, 0, acts 0 s after the first. Sheet `/_blob/2463281beb23cde3abcf4e3bee0095b7`

Joints (parent, pivot): root (none) 440,930; legF (root) 407,445.6; shinF (legF) 402.6,674.4; legN (root) 473,445.6; shinN (legN) 479.6,674.4; torso (root) 440,432.4; fu (torso) 318,264.4; ff (fu) 307,422.8; fh (ff) 302.6,570.2; head (torso) 440,190.4; nu (torso) 559,256.4; nf (nu) 570,414.8; nh (nf) 567.8,562.2; sU (torso) 440,431.6; sL (sU) 440,541.6.

Pieces, back to front:

- **thighF** (joint `legF`): Stock 175281819 (guard in a black suit); width scale 1.2.
- **shinF** (joint `shinF`): Stock 175281819 (guard in a black suit); width scale 1.12.
- **thighN** (joint `legN`): Stock 175281819 (guard in a black suit); width scale 1.26.
- **shinN** (joint `shinN`): Stock 175281819 (guard in a black suit); width scale 1.16.
- **upperF** (joint `fu`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.3.
- **foreF** (joint `ff`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.3.
- **fistF** (joint `fh`): Stock 356050861 (fist bump); width scale 1; flip, border.
- **torso** (joint `torso`): user photo: man in a long black overcoat; width scale 1.3.
- **skirtL** (joint `sL`): user photo: man in a long black overcoat; width scale 1.3.
- **skirtU** (joint `sU`): user photo: man in a long black overcoat; width scale 1.3.
- **head** (joint `head`): user photo: man in a fedora; width scale 1; border, blackout.
- **upperN** (joint `nu`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.35.
- **foreN** (joint `nf`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.35.
- **fistN** (joint `nh`): Stock 274548635 (raised fist); width scale 1; flip, border.
- **swingN** (joint `nh`): Stock 356050861 (fist bump); width scale 1; flip, border; hidden at rest.
- **openN** (joint `nh`): user photo: open hand on black; width scale 1; border; hidden at rest.

Moves (the same for every member of this board unless noted):

- **swing** (1.2s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%, 46%,62%, 100%; root moves 0 0, 10px 0, -32px 0, 0 0
- **grab** (1.5s, ease-in-out): keyframes 0%, 26%,40%, 58%,80%, 100%; root moves 0 0, -16px 0, 6px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 20%, 55%, 100%; root moves 0 0, 18px 0, 5px 0, 0 0
- shown during **swing**: swingN 20-80%
- shown during **grab**: openN 14-46%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- HALF: {'torso': 4, 'head': 3, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 5, 'ff': 8, 'nu': 3, 'nf': 6, 'sU': -4.2, 'sL': -4}
- HAUL: {'torso': 6, 'head': 4, 'legF': 6, 'shinF': 0, 'legN': 2, 'shinN': 4, 'fu': 10, 'ff': 18, 'nu': 34, 'nf': 72, 'nh': 0, 'sU': -0.3, 'sL': 5}
- HIT: {'torso': 12, 'head': 13, 'legF': -4, 'shinF': 5, 'legN': 7, 'shinN': 6, 'fu': -20, 'ff': -28, 'nu': -24, 'nf': -30, 'sU': -1.6, 'sL': 8}
- REACH: {'torso': -12, 'head': -4, 'legF': -8, 'shinF': 4, 'legN': 16, 'shinN': -6, 'fu': -8, 'ff': 0, 'nu': 76, 'nf': 8, 'nh': -6, 'sU': 3.6, 'sL': -4}
- STAND: {'torso': 0, 'head': 0, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 5, 'ff': 8, 'nu': 3, 'nf': 6}
- SWING: {'torso': -15, 'head': -6, 'legF': -14, 'shinF': 8, 'legN': 22, 'shinN': -8, 'fu': -24, 'ff': -30, 'nu': 108, 'nf': 14, 'nh': 8, 'sU': 4.2, 'sL': -6}
- WIND: {'torso': 8, 'head': 4, 'legF': -6, 'shinF': 4, 'legN': 6, 'shinN': 2, 'fu': 14, 'ff': 20, 'nu': -52, 'nf': -40, 'nh': -10, 'sU': -2.4, 'sL': 3}
