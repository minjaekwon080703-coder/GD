# Coyle's dockhands: rig and cut list

Iron Mike Coyle's dockhands: four on the board, since never more than four fight at once; lighter 9-joint rig (thigh and shin are two pieces on one hip joint; forearm and fist on one elbow joint). Two wear the dock heavy's braces and two wear bib overalls, all on the dock heavy's arms, legs and boots, each with his own head. Moves: Swing (`swing`), Take a hit (`hit`), and Scatter (`scatter`) for when Coyle falls. They move onto Coyle's board when he is built. Factory: `handfac.py`.

- **Print:** the lighter print (December 7, 2026; `INKB=0.72` in `cut.py`): about a quarter less solid black than the first street enemies, so folds, lapels and texture show. Flat posterized greys 9 / 42 / 104 / 172, halftone dots only in the light patches, handled-paper finish, grey fasteners at every joint.
- **One sheet per puppet:** each puppet's pieces are packed into one image (`out_<member>/atlas.webp`, positions in `atlas.json`, made by `mkatlas.py`); the board shows each piece as a window onto the sheet. The sheet is printed at twice the board's size.
- **Photos:** pieces marked *user photo* are cut from photos found on Pinterest (backgrounds removed with rembg, small photos upscaled; `pins.py`, `autoseg.py`). **Private prototype only: swap them for licensed or generated photos before any release.** No head shows an eye: a `blackout` or `band` prints over them, or dark lenses cover them.
- **Cut coordinates** are computed from each cut-out's silhouette (`autoseg.py`: neck, torso band, sleeves, side-view leg) and live in the rig modules, in the GD chat's working files (to be synced to `darkroom/puppets/opponents/`). Board size 800 x 960 px.

## Board "Coyles dockhands" [THE WATERFRONT] (`project/Puppet-dockhands.dc.html`)

Buttons: SWING (`swing`), SCATTER (`scatter`), TAKE A HIT (`hit`).

### `hand2`: height scale 0.78, layer offset 0, -8, acts 0.25 s after the first. Sheet `/_blob/225cd9e594e16ea418e147afdfc018d7`

Joints (parent, pivot): root (none) 330,930; legF (root) 308.9,568.5; legN (root) 351.1,568.5; torso (root) 330,559.1; fu (torso) 246,428.8; ff (fu) 238.2,541.1; head (torso) 330,387.5; nu (torso) 410,421.2; nf (nu) 417.8,533.5.

Pieces, back to front:

- **thighF** (joint `legF`): Stock 253014145 (walking man); width scale 1; flip.
- **shinF** (joint `legF`): Stock 314905250 (work boots); width scale 0.82.
- **thighN** (joint `legN`): Stock 815047120 (man with arms crossed); width scale 1.35.
- **shinN** (joint `legN`): Stock 314905250 (work boots); width scale 0.86.
- **upperF** (joint `fu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreF** (joint `ff`): Stock 454703316 (blacksmith); width scale 0.74.
- **fistF** (joint `ff`): Stock 356050861 (fist bump); width scale 1; flip, border.
- **torso** (joint `torso`): user photo: old man in bib overalls and a peaked cap; width scale 1.3.
- **head** (joint `head`): user photo: old man in bib overalls and a peaked cap; width scale 1; border, blackout.
- **upperN** (joint `nu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreN** (joint `nf`): Stock 454703316 (blacksmith); width scale 0.76.
- **fistN** (joint `nf`): Stock 274548635 (raised fist); width scale 1; flip, border.
- **swingN** (joint `nf`): Stock 356050861 (fist bump); width scale 1; flip, border; hidden at rest.

Moves (the same for every member of this board unless noted):

- **swing** (1.1s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 28%, 46%,62%, 100%; root moves 0 0, 8px 0, -24px 0, 0 0
- **scatter** (1.8s, linear): keyframes 0%, 14%, 28%, 42%, 56%,80%, 100%; root moves 0 0, 40px 0, 160px 0, 320px 0, 900px 0, 900px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 28px 0, 8px 0, 0 0
- shown during **swing**: swingN 20-80%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- HALF: {'torso': 5, 'head': 4, 'legF': 2, 'legN': -3, 'fu': 5, 'ff': 8, 'nu': 4, 'nf': 8}
- HIT: {'torso': 16, 'head': 16, 'legF': -7, 'legN': 11, 'fu': -28, 'ff': -38, 'nu': -34, 'nf': -46}
- RUNA: {'torso': 14, 'head': 10, 'legF': 30, 'legN': -28, 'fu': 40, 'ff': 60, 'nu': -40, 'nf': 70}
- RUNB: {'torso': 14, 'head': 10, 'legF': -28, 'legN': 30, 'fu': -40, 'ff': 60, 'nu': 40, 'nf': 70}
- STAND: {'torso': -1, 'head': -1, 'legF': 2, 'legN': -3, 'fu': 5, 'ff': 8, 'nu': 4, 'nf': 8}
- SWING: {'torso': -14, 'head': -6, 'legF': -13, 'legN': 20, 'fu': -22, 'ff': -28, 'nu': 106, 'nf': 16}
- WIND: {'torso': 7, 'head': 4, 'legF': -6, 'legN': 6, 'fu': 14, 'ff': 22, 'nu': -48, 'nf': -40}

### `hand4`: height scale 0.8, layer offset 0, -6, acts 0.75 s after the first. Sheet `/_blob/c8399f2672f339ed0384638dce9218ad`

Joints (parent, pivot): root (none) 660,930; legF (root) 638.4,560.8; legN (root) 681.6,560.8; torso (root) 660,551.2; fu (torso) 573,418.1; ff (fu) 565,533.3; head (torso) 660,375.2; nu (torso) 742,409.6; nf (nu) 750,524.8.

Pieces, back to front:

- **thighF** (joint `legF`): Stock 253014145 (walking man); width scale 1; flip.
- **shinF** (joint `legF`): Stock 314905250 (work boots); width scale 0.82.
- **thighN** (joint `legN`): Stock 815047120 (man with arms crossed); width scale 1.35.
- **shinN** (joint `legN`): Stock 314905250 (work boots); width scale 0.86.
- **upperF** (joint `fu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreF** (joint `ff`): Stock 454703316 (blacksmith); width scale 0.74.
- **fistF** (joint `ff`): Stock 356050861 (fist bump); width scale 1; flip, border.
- **torso** (joint `torso`): user photo: old man in bib overalls and a peaked cap; width scale 1.3.
- **head** (joint `head`): user photo: old man in a flat cap; width scale 1; border, blackout.
- **upperN** (joint `nu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreN** (joint `nf`): Stock 454703316 (blacksmith); width scale 0.76.
- **fistN** (joint `nf`): Stock 274548635 (raised fist); width scale 1; flip, border.
- **swingN** (joint `nf`): Stock 356050861 (fist bump); width scale 1; flip, border; hidden at rest.

### `hand1`: height scale 0.84, layer offset 0, 2, acts 0.0 s after the first. Sheet `/_blob/20a1b312fd476ca20092fc092bdba7e9`

Joints (parent, pivot): root (none) 170,930; legF (root) 147.3,545.4; legN (root) 192.7,545.4; torso (root) 170,535.4; fu (torso) 107,382.8; ff (fu) 98.6,503.8; head (torso) 170,350.6; nu (torso) 232,385.4; nf (nu) 240.4,506.4.

Pieces, back to front:

- **thighF** (joint `legF`): Stock 253014145 (walking man); width scale 1; flip.
- **shinF** (joint `legF`): Stock 314905250 (work boots); width scale 0.82.
- **thighN** (joint `legN`): Stock 815047120 (man with arms crossed); width scale 1.35.
- **shinN** (joint `legN`): Stock 314905250 (work boots); width scale 0.86.
- **upperF** (joint `fu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreF** (joint `ff`): Stock 454703316 (blacksmith); width scale 0.74.
- **fistF** (joint `ff`): Stock 356050861 (fist bump); width scale 1; flip, border.
- **torso** (joint `torso`): Stock 284721306 (braces over a white tee); width scale 1.3.
- **head** (joint `head`): user photo: bearded man in a watch cap; width scale 1; border, blackout.
- **upperN** (joint `nu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreN** (joint `nf`): Stock 454703316 (blacksmith); width scale 0.76.
- **fistN** (joint `nf`): Stock 274548635 (raised fist); width scale 1; flip, border.
- **swingN** (joint `nf`): Stock 356050861 (fist bump); width scale 1; flip, border; hidden at rest.

### `hand3`: height scale 0.88, layer offset 0, 4, acts 0.5 s after the first. Sheet `/_blob/3768e7f0c59006257bc89507b29c4668`

Joints (parent, pivot): root (none) 500,930; legF (root) 476.2,530.1; legN (root) 523.8,530.1; torso (root) 500,519.5; fu (torso) 433,360.6; ff (fu) 424.2,487.3; head (torso) 500,325.9; nu (torso) 566,365.1; nf (nu) 574.8,491.8.

Pieces, back to front:

- **thighF** (joint `legF`): Stock 253014145 (walking man); width scale 1; flip.
- **shinF** (joint `legF`): Stock 314905250 (work boots); width scale 0.82.
- **thighN** (joint `legN`): Stock 815047120 (man with arms crossed); width scale 1.35.
- **shinN** (joint `legN`): Stock 314905250 (work boots); width scale 0.86.
- **upperF** (joint `fu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreF** (joint `ff`): Stock 454703316 (blacksmith); width scale 0.74.
- **fistF** (joint `ff`): Stock 356050861 (fist bump); width scale 1; flip, border.
- **torso** (joint `torso`): Stock 284721306 (braces over a white tee); width scale 1.3.
- **head** (joint `head`): user photo: young man in a checked flat cap; width scale 1; border, blackout.
- **upperN** (joint `nu`): Stock 284721306 (braces over a white tee); width scale 1.4.
- **foreN** (joint `nf`): Stock 454703316 (blacksmith); width scale 0.76.
- **fistN** (joint `nf`): Stock 274548635 (raised fist); width scale 1; flip, border.
- **swingN** (joint `nf`): Stock 356050861 (fist bump); width scale 1; flip, border; hidden at rest.
