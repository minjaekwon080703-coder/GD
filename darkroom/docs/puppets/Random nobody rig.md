# The random nobody: rig and cut list

Tonight's killer, caught at the scene between 3:15 and 3:45. **Five kinds** (Writing.md) on **two boards**: the drunk at the pub, the dock gang member and the cop on his beat (1 of 2); a sailor on leave and a cab driver (2 of 2). These are the **side-on, full-body** puppets, facing left; the front-facing, waist-up ones for the first-person table are still to build with the other suspects. Lighter rig, 9 joints each. Moves: I was home all night (`home`, the Opportunity lie; no red on the puppet), Clam up (`clam`), Bolt (`bolt`), Take a hit (`hit`). All five share one pair of side-view legs. Factory: `nobfac.py`.

- **Print:** the lighter print (December 7, 2026; `INKB=0.72` in `cut.py`): about a quarter less solid black than the first street enemies, so folds, lapels and texture show. Flat posterized greys 9 / 42 / 104 / 172, halftone dots only in the light patches, handled-paper finish, grey fasteners at every joint.
- **One sheet per puppet:** each puppet's pieces are packed into one image (`out_<member>/atlas.webp`, positions in `atlas.json`, made by `mkatlas.py`); the board shows each piece as a window onto the sheet. The sheet is printed at twice the board's size.
- **Photos:** pieces marked *user photo* are cut from photos found on Pinterest (backgrounds removed with rembg, small photos upscaled; `pins.py`, `autoseg.py`). **Private prototype only: swap them for licensed or generated photos before any release.** No head shows an eye: a `blackout` or `band` prints over them, or dark lenses cover them.
- **Cut coordinates** are computed from each cut-out's silhouette (`autoseg.py`: neck, torso band, sleeves, side-view leg) and live in the rig modules, in the GD chat's working files (to be synced to `darkroom/puppets/opponents/`). Board size 800 x 960 px.

## Board "The random nobody" [SUSPECT] [1 OF 2] (`project/Puppet-random-nobody.dc.html`)

Buttons: I WAS HOME (`home`), CLAM UP (`clam`), BOLT (`bolt`), TAKE A HIT (`hit`).

### `nob2` (gang): height scale 0.78, layer offset 138, -6, acts 0.12 s after the first. Sheet `/_blob/c5620e7b63fca2ec4340f83c0cd8eb98`

Joints (parent, pivot): root (none) 262,930; legF (root) 240.9,568.5; legN (root) 283.1,568.5; torso (root) 262,559.1; fu (torso) 183,453.7; ff (fu) 175.2,566; head (torso) 262,387.5; nu (torso) 339,451.7; nf (nu) 346.8,564.

Pieces, back to front:

- **legF** (joint `legF`): user photo: side-on man in dark trousers; width scale 1.08.
- **legN** (joint `legN`): user photo: side-on man in dark trousers; width scale 1.14.
- **upperF** (joint `fu`): user photo: dock worker in a flat cap and denim jacket; width scale 1.25.
- **foreF** (joint `ff`): user photo: dock worker in a flat cap and denim jacket; width scale 1.25.
- **handF** (joint `ff`): user photo: dock worker in a flat cap and denim jacket; width scale 1; border.
- **openF** (joint `ff`): user photo: open hand on black; width scale 1; border; hidden at rest.
- **torso** (joint `torso`): user photo: dock worker in a flat cap and denim jacket; width scale 1.3.
- **head** (joint `head`): user photo: dock worker in a flat cap and denim jacket; width scale 1; border, blackout.
- **upperN** (joint `nu`): user photo: dock worker in a flat cap and denim jacket; width scale 1.3.
- **foreN** (joint `nf`): user photo: dock worker in a flat cap and denim jacket; width scale 1.3.
- **handN** (joint `nf`): user photo: dock worker in a flat cap and denim jacket; width scale 1; border.
- **openN** (joint `nf`): user photo: open hand on black; width scale 1; border; hidden at rest.

Moves (the same for every member of this board unless noted):

- **home** (1.9s, ease-in-out): keyframes 0%, 22%, 40%, 58%, 74%,82%, 100%; root moves 0 0, 8px 0, 0 0
- **clam** (1.9s, ease-in-out): keyframes 0%, 26%,82%, 100%; root moves 0 0, 10px 0, 0 0
- **bolt** (1.8s, linear): keyframes 0%, 14%, 28%, 42%, 56%,80%, 100%; root moves 0 0, 40px 0, 160px 0, 320px 0, 900px 0, 900px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 26px 0, 8px 0, 0 0
- shown during **home**: openN 14-88%, openF 14-88%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- CLAM: {'torso': 5, 'head': -12, 'legF': 2, 'legN': -6, 'fu': 44, 'ff': 108, 'nu': 34, 'nf': 118}
- HALF: {'torso': 3, 'head': 2, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 10, 'nu': 4, 'nf': 10}
- HIT: {'torso': 17, 'head': 15, 'legF': -8, 'legN': 12, 'fu': -28, 'ff': -38, 'nu': -32, 'nf': -42}
- HOMEA: {'torso': 6, 'head': 8, 'legF': 2, 'legN': -3, 'fu': 40, 'ff': 92, 'nu': 30, 'nf': 96}
- HOMEB: {'torso': 3, 'head': 2, 'legF': 2, 'legN': -3, 'fu': 50, 'ff': 76, 'nu': 40, 'nf': 80}
- RUNA: {'torso': 14, 'head': 10, 'legF': 30, 'legN': -28, 'fu': 40, 'ff': 60, 'nu': -40, 'nf': 70}
- RUNB: {'torso': 14, 'head': 10, 'legF': -28, 'legN': 30, 'fu': -40, 'ff': 60, 'nu': 40, 'nf': 70}
- STAND: {'torso': -2, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 10, 'nu': 4, 'nf': 10}

### `nob1` (drunk): height scale 0.8, layer offset 64, 2, acts 0.0 s after the first. Sheet `/_blob/8d72f580498ba023280bcdc1a3b32e7a`

Joints (parent, pivot): root (none) 126,930; legF (root) 105.2,560.8; legN (root) 146.8,560.8; torso (root) 126,551.2; fu (torso) 56,411.2; ff (fu) 48,526.4; head (torso) 126,375.2; nu (torso) 194,410.2; nf (nu) 202,525.4.

Pieces, back to front:

- **legF** (joint `legF`): user photo: side-on man in dark trousers; width scale 1.
- **legN** (joint `legN`): user photo: side-on man in dark trousers; width scale 1.06.
- **upperF** (joint `fu`): Stock 175281819 (guard in a black suit); width scale 1.12.
- **foreF** (joint `ff`): Stock 175281819 (guard in a black suit); width scale 1.12.
- **handF** (joint `ff`): user photo: fist in a shirt cuff; width scale 1; border.
- **openF** (joint `ff`): user photo: open hand on black; width scale 1; border; hidden at rest.
- **torso** (joint `torso`): user photo: man in a double-breasted suit; width scale 0.95.
- **head** (joint `head`): user photo: tousled young man looking down; width scale 1; flip, border, blackout.
- **upperN** (joint `nu`): Stock 175281819 (guard in a black suit); width scale 1.17.
- **foreN** (joint `nf`): Stock 175281819 (guard in a black suit); width scale 1.17.
- **handN** (joint `nf`): user photo: fist in a shirt cuff; width scale 1; border.
- **openN** (joint `nf`): user photo: open hand on black; width scale 1; border; hidden at rest.

### `nob3` (cop): height scale 0.83, layer offset 206, 4, acts 0.24 s after the first. Sheet `/_blob/18c6ffbc0be09e719144908c56461d92`

Joints (parent, pivot): root (none) 404,930; legF (root) 380.8,549.3; legN (root) 427.2,549.3; torso (root) 404,539.3; fu (torso) 332,406.9; ff (fu) 323.7,526.4; head (torso) 404,356.7; nu (torso) 473,403.9; nf (nu) 481.3,523.4.

Pieces, back to front:

- **legF** (joint `legF`): user photo: side-on man in dark trousers; width scale 1.08.
- **legN** (joint `legN`): user photo: side-on man in dark trousers; width scale 1.14.
- **upperF** (joint `fu`): user photo: police chief in shirt and cross-belt; width scale 1.2.
- **foreF** (joint `ff`): user photo: police chief in shirt and cross-belt; width scale 1.2.
- **handF** (joint `ff`): user photo: police chief in shirt and cross-belt; width scale 1; border.
- **openF** (joint `ff`): user photo: open hand on black; width scale 1; border; hidden at rest.
- **torso** (joint `torso`): user photo: police chief in shirt and cross-belt; width scale 1.3.
- **head** (joint `head`): user photo: police chief in shirt and cross-belt; width scale 1; border, blackout.
- **upperN** (joint `nu`): user photo: police chief in shirt and cross-belt; width scale 1.25.
- **foreN** (joint `nf`): user photo: police chief in shirt and cross-belt; width scale 1.25.
- **handN** (joint `nf`): user photo: police chief in shirt and cross-belt; width scale 1; border.
- **openN** (joint `nf`): user photo: open hand on black; width scale 1; border; hidden at rest.

## Board "The random nobody" [SUSPECT] [2 OF 2] (`project/Puppet-random-nobody-2.dc.html`)

Buttons: I WAS HOME (`home`), CLAM UP (`clam`), BOLT (`bolt`), TAKE A HIT (`hit`).

### `nob4` (sailor): height scale 0.8, layer offset -256, -4, acts 0.36 s after the first. Sheet `/_blob/1509360df4399e6a10c543ec37ea3bb8`

Joints (parent, pivot): root (none) 546,930; legF (root) 526,560.8; legN (root) 566,560.8; torso (root) 546,551.2; fu (torso) 480,424.2; ff (fu) 472,539.4; head (torso) 546,375.2; nu (torso) 609,418.2; nf (nu) 617,533.4.

Pieces, back to front:

- **legF** (joint `legF`): user photo: side-on man in dark trousers; width scale 1.
- **legN** (joint `legN`): user photo: side-on man in dark trousers; width scale 1.06.
- **upperF** (joint `fu`): user photo: sailor's pea coat; width scale 1.1.
- **foreF** (joint `ff`): user photo: sailor's pea coat; width scale 1.1.
- **handF** (joint `ff`): user photo: old man in bib overalls and a peaked cap; width scale 1; border.
- **openF** (joint `ff`): user photo: open hand on black; width scale 1; border; hidden at rest.
- **torso** (joint `torso`): user photo: sailor's pea coat; width scale 1.2.
- **head** (joint `head`): user photo: sailor in a white cap; width scale 1; flip, border, band.
- **upperN** (joint `nu`): user photo: sailor's pea coat; width scale 1.15.
- **foreN** (joint `nf`): user photo: sailor's pea coat; width scale 1.15.
- **handN** (joint `nf`): user photo: old man in bib overalls and a peaked cap; width scale 1; border.
- **openN** (joint `nf`): user photo: open hand on black; width scale 1; border; hidden at rest.

Moves (the same for every member of this board unless noted):

- **home** (1.9s, ease-in-out): keyframes 0%, 22%, 40%, 58%, 74%,82%, 100%; root moves 0 0, 8px 0, 0 0
- **clam** (1.9s, ease-in-out): keyframes 0%, 26%,82%, 100%; root moves 0 0, 10px 0, 0 0
- **bolt** (1.8s, linear): keyframes 0%, 14%, 28%, 42%, 56%,80%, 100%; root moves 0 0, 40px 0, 160px 0, 320px 0, 900px 0, 900px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 26px 0, 8px 0, 0 0
- shown during **home**: openN 14-88%, openF 14-88%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- CLAM: {'torso': 5, 'head': -12, 'legF': 2, 'legN': -6, 'fu': 44, 'ff': 108, 'nu': 34, 'nf': 118}
- HALF: {'torso': 4, 'head': 1, 'legF': 2, 'legN': -5, 'fu': 6, 'ff': 12, 'nu': 6, 'nf': 14}
- HIT: {'torso': 17, 'head': 15, 'legF': -8, 'legN': 12, 'fu': -28, 'ff': -38, 'nu': -32, 'nf': -42}
- HOMEA: {'torso': 6, 'head': 8, 'legF': 2, 'legN': -5, 'fu': 40, 'ff': 92, 'nu': 30, 'nf': 96}
- HOMEB: {'torso': 3, 'head': 2, 'legF': 2, 'legN': -5, 'fu': 50, 'ff': 76, 'nu': 40, 'nf': 80}
- RUNA: {'torso': 14, 'head': 10, 'legF': 30, 'legN': -28, 'fu': 40, 'ff': 60, 'nu': -40, 'nf': 70}
- RUNB: {'torso': 14, 'head': 10, 'legF': -28, 'legN': 30, 'fu': -40, 'ff': 60, 'nu': 40, 'nf': 70}
- STAND: {'torso': -1, 'head': -3, 'legF': 2, 'legN': -5, 'fu': 6, 'ff': 12, 'nu': 6, 'nf': 14}

### `nob5` (cabbie): height scale 0.76, layer offset -154, 2, acts 0.48 s after the first. Sheet `/_blob/d41c0deac6efa8ae7c5283feb19683fb`

Joints (parent, pivot): root (none) 684,930; legF (root) 665.8,576.2; legN (root) 702.2,576.2; torso (root) 684,567; fu (torso) 617,448.2; ff (fu) 609.4,557.6; head (torso) 684,399.8; nu (torso) 748,446.2; nf (nu) 755.6,555.6.

Pieces, back to front:

- **legF** (joint `legF`): user photo: side-on man in dark trousers; width scale 0.94.
- **legN** (joint `legN`): user photo: side-on man in dark trousers; width scale 1.
- **upperF** (joint `fu`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.1.
- **foreF** (joint `ff`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.1.
- **handF** (joint `ff`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1; border.
- **openF** (joint `ff`): user photo: open hand on black; width scale 1; border; hidden at rest.
- **torso** (joint `torso`): user photo: cab driver in a long dust coat; width scale 1.2.
- **skirt** (joint `torso`): user photo: cab driver in a long dust coat; width scale 1.2.
- **head** (joint `head`): user photo: cab driver in a long dust coat; width scale 1; border, blackout.
- **upperN** (joint `nu`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.15.
- **foreN** (joint `nf`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1.15.
- **handN** (joint `nf`): user photo: grey double-breasted greatcoat with leather gloves; width scale 1; border.
- **openN** (joint `nf`): user photo: open hand on black; width scale 1; border; hidden at rest.
