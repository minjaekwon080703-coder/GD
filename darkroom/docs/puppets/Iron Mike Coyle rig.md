# Iron Mike Coyle: rig and cut list

Iron Mike Coyle, the waterfront mini boss, as an old bull longshoreman (your call, December 7, 2026): flat cap and grey beard with the eyes printed over, a black knit sweater on a big frame, the guard's dark trousers, worn rigger boots and a cargo hook carried by its twine in his far hand (moved from his belt Dec 7, 2026, at your call; the head was also lowered to sit on the collar). 13 joints; the near hand swaps for each move: a big raised fist (Hook, Haymaker), an open grabbing hand (Iron grip) and a pointing hand (Rally). Moves from Gameplay.md: Hook (`hookp`), Iron grip (`grip`), Rally (`rally`), Haymaker (`hay`) and Take a hit (`hit`). Two of his dockhands (see Dockhands rig.md) stand on his board with their own Swing and Scatter; the other two arrive in the fight. Not used from the photos sent: the crane hook on a chain, the plaid-shirt man, the herringbone and green overcoats, the captain's-cap portrait, the muscled arm and the checked trousers. Rig module `rig_coyle.py`, board `b_coyle.py`.

- **Print:** the lighter print (December 7, 2026; `INKB=0.72` in `cut.py`): about a quarter less solid black than the first street enemies, so folds, lapels and texture show. Flat posterized greys 9 / 42 / 104 / 172, halftone dots only in the light patches, handled-paper finish, grey fasteners at every joint.
- **One sheet per puppet:** each puppet's pieces are packed into one image (`out_<member>/atlas.webp`, positions in `atlas.json`, made by `mkatlas.py`); the board shows each piece as a window onto the sheet. The sheet is printed at twice the board's size.
- **Photos:** pieces marked *user photo* are cut from photos found on Pinterest (backgrounds removed with rembg, small photos upscaled; `pins.py`, `autoseg.py`). **Private prototype only: swap them for licensed or generated photos before any release.** No head shows an eye: a `blackout` or `band` prints over them, or dark lenses cover them.
- **Cut coordinates** are computed from each cut-out's silhouette (`autoseg.py`: neck, torso band, sleeves, side-view leg) and live in the rig modules, in the GD chat's working files (to be synced to `darkroom/puppets/opponents/`). Board size 800 x 960 px.

## Board "Iron Mike Coyle" [MINI BOSS] [THE WATERFRONT] (`project/Puppet-iron-mike-coyle.dc.html`)

Buttons: HOOK (`hookp`), IRON GRIP (`grip`), RALLY (`rally`), HAYMAKER (`hay`), SWING (`swing`), TAKE A HIT (`hit`), SCATTER (`scatter`).

### `hand4`: height scale 0.8, layer offset 30, 10, acts 0.75 s after the first. Sheet `/_blob/c8399f2672f339ed0384638dce9218ad`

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

### `hand2`: height scale 0.78, layer offset -190, 16, acts 0.25 s after the first. Sheet `/_blob/225cd9e594e16ea418e147afdfc018d7`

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

### `coyle`: height scale 1.03, layer offset 0, 0, acts 0 s after the first. Sheet `/_blob/3243ef5b521e5e3e41761a8fec3cc260`

Joints (parent, pivot): root (none) 420,930; legF (root) 384,472.5; shinF (legF) 379.9,686.7; legN (root) 456,472.5; shinN (legN) 462.2,686.7; torso (root) 420,460.1; fu (torso) 296,294.3; ff (fu) 285.7,442.6; fh (ff) 281.6,580.6; head (torso) 420,233.5; nu (torso) 540,284.5; nf (nu) 550.3,432.8; nh (nf) 548.2,570.8.

Pieces, back to front:

- **thighF** (joint `legF`): Stock 175281819 (guard in a black suit); width scale 1.4.
- **shinF** (joint `shinF`): pin_c_rigger.png; width scale 1.
- **thighN** (joint `legN`): Stock 175281819 (guard in a black suit); width scale 1.45.
- **shinN** (joint `shinN`): pin_c_rigger.png; width scale 1.
- **upperF** (joint `fu`): pin_c_sweater.png; width scale 1.5.
- **foreF** (joint `ff`): pin_c_sweater.png; width scale 1.45.
- **fistF** (joint `fh`): pin_c_sweater.png; width scale 1.2; border.
- **torso** (joint `torso`): pin_c_sweater.png; width scale 1.5.
- **hook** (joint `fh`, hangs from the far fist; `HOOKAT=side` in `rig_coyle.py` puts it back on the hip): pin_c_hook.png; width scale 1; border.
- **head** (joint `head`): pin_c_flatcap.png; width scale 1; border, band.
- **upperN** (joint `nu`): pin_c_sweater.png; width scale 1.55.
- **foreN** (joint `nf`): pin_c_sweater.png; width scale 1.5.
- **fistN** (joint `nh`): pin_c_fist.png; width scale 1; border.
- **gripN** (joint `nh`): pin_c_grab.png; width scale 1; border; hidden at rest.
- **pointN** (joint `nh`): pin_c_point.png; width scale 1; border; hidden at rest.

Coyle's moves: **hookp** (1 s: wind, a short arc at shoulder height), **grip** (1.5 s: the open hand reaches, takes hold, hauls back; grabbing hand shown 16-50%), **rally** (1.6 s: he turns his head and points his men in; pointing hand shown 14-84%), **hay** (1.5 s: the arm goes all the way back and up, then down through), **hit** (0.9 s). Poses and timings are in `rig_coyle.py`.

## User photos (Pinterest, December 7, 2026; private prototype only)
- `pin_c_flatcap.png`: an older man in a grey flat cap with a grey beard and a black turtleneck (the head; a solid band prints over the eyes).
- `pin_c_sweater.png`: a man in a black crew-neck sweater, work trousers and tan boots, front-on (the torso, both sleeves and the far hand).
- `pin_c_rigger.png`: legs in leather trousers and worn rigger boots, front-on (both shins).
- `pin_c_fist.png`: a big raised fist, grey print (the punching fist).
- `pin_c_grab.png`: an open, grabbing hand (Iron grip).
- `pin_c_point.png`: a man in a suit pointing, side view (only the pointing hand, for Rally).
- `pin_c_hook.png`: a rusty hook with twine at the eye (the cargo hook).
- Sent but not used yet: a crane hook on a chain (`pin_c_crane.png`), a bearded man in a plaid shirt and jeans, an old man in a herringbone overcoat, an old man in a green overcoat and knit cap, an old man in a captain's cap and red sweater, a muscled arm in a black tee, checked work trousers (the rest of that photo was lost to background removal).
