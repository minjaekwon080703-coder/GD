# Mickey Shaw: rig and cut list

Mickey Shaw, the middle boss (after 3:15), as a plainclothes lieutenant (your call, December 7, 2026): Kessler's old partner in a grey fedora pulled low, his face lost in the brim's shadow (`blackout`, so the hat prints as a black silhouette), a long check trench coat worn open over a dark suit and tie, a detective's badge on his belt and a nightstick in the near hand. Faces left; the head and torso are mirrored from a front-on photo. 13 joints. The coat's skirt is cut onto each thigh (hem at the knee), so the coat swings with his legs; trousers and shoes below. The far hand is the relaxed hand from the coat photo and the near hand is the fist on the nightstick, so the two hands differ. Moves from Gameplay.md: Nightstick (`stick`), Grapple (`grapple`), Shoulder charge (`charge`), I know that trick (`memory`: a remembered move; he touches his brim, then throws your own move back) and Take a hit (`hit`). Rig module `rig_shaw.py`, board `b_shaw.py`. Revised the same night at your call: longer legs and a shorter body (height scale 1.16, trunk 186), a smaller head (142 tall with the hat) and a badge about 2.5 times bigger, clipped at the front of his belt.

- **Print:** the lighter print (December 7, 2026; `INKB=0.72` in `cut.py`): about a quarter less solid black than the first street enemies, so folds, lapels and texture show. Flat posterized greys 9 / 42 / 104 / 172, halftone dots only in the light patches, handled-paper finish, grey fasteners at every joint.
- **One sheet per puppet:** each puppet's pieces are packed into one image (`out_<member>/atlas.webp`, positions in `atlas.json`, made by `mkatlas.py`); the board shows each piece as a window onto the sheet. The sheet is printed at twice the board's size.
- **Photos:** pieces marked *user photo* are cut from photos found on Pinterest (backgrounds removed with rembg, small photos upscaled; `pins.py`, `autoseg.py`). **Private prototype only: swap them for licensed or generated photos before any release.** No head shows an eye: a `blackout` or `band` prints over them, or dark lenses cover them.
- **Cut coordinates** are computed from each cut-out's silhouette (`autoseg.py`: neck, torso band, sleeves, side-view leg) and live in the rig modules, in the GD chat's working files (to be synced to `darkroom/puppets/opponents/`). Board size 800 x 960 px.

## Board "Mickey Shaw" [BOSS] [AFTER 3:15] (`project/Puppet-mickey-shaw.dc.html`)

Buttons: NIGHTSTICK (`stick`), GRAPPLE (`grapple`), SHOULDER CHARGE (`charge`), I KNOW THAT TRICK (`memory`), TAKE A HIT (`hit`).

### `shaw`: height scale 1.16, layer offset 0, 0, acts 0 s after the first. Sheet `/_blob/5fbe4fc61100e6ba78d1d3241d47e5ef`

Joints (parent, pivot): root (none) 420,930; legF (root) 390,422.6; shinF (legF) 385.4,663.8; legN (root) 450,422.6; shinN (legN) 457,663.8; torso (root) 420,408.6; fu (torso) 322,270.2; ff (fu) 310.4,437.2; fh (ff) 305.8,592.7; head (torso) 420,206.8; nu (torso) 514,268.4; nf (nu) 525.6,435.4; nh (nf) 523.3,590.9.

Pieces, back to front:

- **shinF** (joint `shinF`): pin_sh_trench.png; width scale 1.
- **thighF** (joint `legF`): pin_sh_trench.png; width scale 0.95.
- **shinN** (joint `shinN`): pin_sh_trench.png; width scale 1; flip.
- **thighN** (joint `legN`): pin_sh_trench.png; width scale 1.
- **upperF** (joint `fu`): pin_sh_trench.png; width scale 1.2.
- **foreF** (joint `ff`): pin_sh_trench.png; width scale 1.15.
- **fistF** (joint `fh`): pin_sh_trench.png; width scale 1.1; border.
- **torso** (joint `torso`): pin_sh_trench.png; width scale 1.15; flip.
- **badge** (joint `torso`): pin_sh_badge.png; width scale 1; border.
- **head** (joint `head`): pin_sh_trench.png; width scale 1; flip, border, blackout.
- **upperN** (joint `nu`): pin_sh_trench.png; width scale 1.25.
- **foreN** (joint `nf`): pin_sh_trench.png; width scale 1.2.
- **stickN** (joint `nh`): pin_sh_stick.png; width scale 1; border.

Moves (the same for every member of this board unless noted):

- **stick** (1.2s, cubic-bezier(.35,.1,.3,1)): keyframes 0%, 34%, 52%,64%, 100%; root moves 0 0, 8px 0, -26px 0, 0 0
- **grapple** (1.6s, ease-in-out): keyframes 0%, 28%,40%, 58%,84%, 100%; root moves 0 0, -24px 0, -8px 0, 0 0
- **charge** (1.3s, cubic-bezier(.4,0,.3,1)): keyframes 0%, 30%, 50%,62%, 100%; root moves 0 0, 14px 0, -70px 0, 0 0
- **memory** (1.8s, ease-in-out): keyframes 0%, 22%,48%, 64%,74%, 100%; root moves 0 0, 0 0, -22px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 20%, 55%, 100%; root moves 0 0, 18px 0, 5px 0, 0 0

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- BACK: {'torso': -12, 'head': -6, 'legF': -10, 'shinF': 5, 'legN': 14, 'shinN': -4, 'fu': 84, 'ff': 4, 'nu': 2, 'nf': 30, 'nh': -6}
- CHRG: {'torso': -32, 'head': 14, 'legF': -30, 'shinF': 14, 'legN': 30, 'shinN': -14, 'fu': 10, 'ff': 70, 'nu': 10, 'nf': 70, 'nh': -6}
- CRCH: {'torso': -10, 'head': 8, 'legF': -14, 'shinF': 18, 'legN': 18, 'shinN': 6, 'fu': 18, 'ff': 60, 'nu': 20, 'nf': 60, 'nh': -6}
- GRAB: {'torso': -12, 'head': -4, 'legF': -10, 'shinF': 5, 'legN': 14, 'shinN': -4, 'fu': 82, 'ff': 10, 'nu': 88, 'nf': 4, 'nh': 70}
- HALF: {'torso': 4, 'head': 4, 'legF': 3, 'shinF': -1, 'legN': -4, 'shinN': 2, 'fu': 4, 'ff': 8, 'nu': 6, 'nf': 18, 'nh': -6}
- HIT: {'torso': 11, 'head': 14, 'legF': -4, 'shinF': 5, 'legN': 7, 'shinN': 6, 'fu': -18, 'ff': -24, 'nu': -22, 'nf': -18, 'nh': -6}
- HOLD: {'torso': 6, 'head': 4, 'legF': 4, 'shinF': -1, 'legN': 2, 'shinN': 2, 'fu': 60, 'ff': 60, 'nu': 62, 'nf': 56, 'nh': 60}
- STAND: {'torso': -1, 'head': 2, 'legF': 3, 'shinF': -1, 'legN': -4, 'shinN': 2, 'fu': 4, 'ff': 8, 'nu': 6, 'nf': 18, 'nh': -6}
- STKDN: {'torso': -14, 'head': -6, 'legF': -12, 'shinF': 6, 'legN': 16, 'shinN': -6, 'fu': -14, 'ff': -16, 'nu': 70, 'nf': 10, 'nh': 30}
- STKUP: {'torso': 6, 'head': 2, 'legF': -2, 'shinF': -1, 'legN': 6, 'shinN': 2, 'fu': 14, 'ff': 20, 'nu': -96, 'nf': -50, 'nh': -46}
- TIP: {'torso': 2, 'head': -6, 'legF': 3, 'shinF': -1, 'legN': -4, 'shinN': 2, 'fu': 118, 'ff': 112, 'nu': 4, 'nf': 14, 'nh': -6}

## User photos (Pinterest, December 7, 2026; private prototype only)
- `pin_sh_trench.png`: an unknown model, front-on, in a grey fedora, a long check trench coat over a dark suit and tie, black shoes (the head, mirrored, face in the brim's shadow; the torso; both sleeves; the far hand; the coat skirt on both thighs; both shins and shoes).
- `pin_sh_stick.png`: a fist gripping a black nightstick (the near hand and the stick, one piece).
- `pin_sh_badge.png`: a detective's badge in a leather holder (on his belt).
- Sent but not used: a belted herringbone overcoat with a homburg, a sheriff, a traffic cop pointing, and two trench coat photos of famous actors (never their faces).
