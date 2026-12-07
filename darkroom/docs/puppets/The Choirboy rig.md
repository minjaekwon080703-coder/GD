# The Choirboy: rig and cut list

The Choirboy, the jazz club mini boss, as a boxer in Sunday clothes (your call, December 7, 2026): a big, broad man in a pinstripe suit, no hat, standing in a boxer's guard with taped knuckles. His head is mirrored so he faces left, and the top of his face is solid shadow down to the moustache (`blackout`; a thin band over just the eyes looked awkward). Revised the same night at your call: torso 1.55x wider, broader shoulders, heavier sleeves, thighs and shins, bigger fists, and the shoulders re-seated on the new torso so the arms no longer float. 13 joints; the near hand swaps to an open, wrapped hand for Verse, where he tips his head back and keeps time on his chest. Moves from Gameplay.md: Jab (`jab`, twice), Counter (`counter`: covers up, then fires a hook back), Hook (`hookp`), Verse (`verse`, no words) and Take a hit (`hit`). Rig module `rig_choir.py`, board `b_choir.py`. Also mirrored (your call): the suit pieces, so his body turns the same way as his head, and the far fist, so his two fists read as a left and a right.

- **Print:** the lighter print (December 7, 2026; `INKB=0.72` in `cut.py`): about a quarter less solid black than the first street enemies, so folds, lapels and texture show. Flat posterized greys 9 / 42 / 104 / 172, halftone dots only in the light patches, handled-paper finish, grey fasteners at every joint.
- **One sheet per puppet:** each puppet's pieces are packed into one image (`out_<member>/atlas.webp`, positions in `atlas.json`, made by `mkatlas.py`); the board shows each piece as a window onto the sheet. The sheet is printed at twice the board's size.
- **Photos:** pieces marked *user photo* are cut from photos found on Pinterest (backgrounds removed with rembg, small photos upscaled; `pins.py`, `autoseg.py`). **Private prototype only: swap them for licensed or generated photos before any release.** No head shows an eye: a `blackout` or `band` prints over them, or dark lenses cover them.
- **Cut coordinates** are computed from each cut-out's silhouette (`autoseg.py`: neck, torso band, sleeves, side-view leg) and live in the rig modules, in the GD chat's working files (to be synced to `darkroom/puppets/opponents/`). Board size 800 x 960 px.

## Board "The Choirboy" [MINI BOSS] [THE JAZZ CLUB] (`project/Puppet-the-choirboy.dc.html`)

Buttons: JAB (`jab`), COUNTER (`counter`), HOOK (`hookp`), VERSE (`verse`), TAKE A HIT (`hit`).

### `choir`: height scale 1.1, layer offset 0, 0, acts 0 s after the first. Sheet `/_blob/b945bd988271255d629bd8483ab781b7`

Joints (parent, pivot): root (none) 420,930; legF (root) 380,445.6; shinF (legF) 375.6,674.4; legN (root) 460,445.6; shinN (legN) 466.6,674.4; torso (root) 420,432.4; fu (torso) 314,240.6; ff (fu) 303,399; fh (ff) 298.6,546.4; head (torso) 420,190.4; nu (torso) 521,256.6; nf (nu) 532,415; nh (nf) 529.8,562.4.

Pieces, back to front:

- **thighF** (joint `legF`): pin_ch_pin.png; width scale 0.92; flip.
- **shinF** (joint `shinF`): Stock 175281819 (guard in a black suit); width scale 1.45.
- **thighN** (joint `legN`): pin_ch_pin.png; width scale 0.96; flip.
- **shinN** (joint `shinN`): Stock 175281819 (guard in a black suit); width scale 1.5.
- **upperF** (joint `fu`): pin_ch_pin.png; width scale 1.08; flip.
- **foreF** (joint `ff`): pin_ch_pin.png; width scale 0.98; flip.
- **fistF** (joint `fh`): pin_ch_tape.png; width scale 1; flip, border.
- **torso** (joint `torso`): pin_ch_pin.png; width scale 1.55; flip.
- **head** (joint `head`): pin_ch_pin.png; width scale 1; flip, border, blackout.
- **upperN** (joint `nu`): pin_ch_pin.png; width scale 1.14; flip.
- **foreN** (joint `nf`): pin_ch_pin.png; width scale 1.04; flip.
- **fistN** (joint `nh`): pin_ch_tape.png; width scale 1; border.
- **openN** (joint `nh`): pin_ch_wrap.png; width scale 1; border; hidden at rest.

Moves (the same for every member of this board unless noted):

- **jab** (1.1s, cubic-bezier(.2,.8,.3,1)): keyframes 0%, 16%, 32%, 50%, 68%,100%; root moves 0 0, -14px 0, 0 0, -18px 0, 0 0
- **counter** (1.6s, ease-in-out): keyframes 0%, 20%,62%, 74%, 100%; root moves 0 0, 10px 0, -22px 0, 0 0
- **hookp** (1s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%, 50%,62%, 100%; root moves 0 0, 6px 0, -24px 0, 0 0
- **verse** (2.4s, ease-in-out): keyframes 0%, 18%, 34%, 50%, 66%, 82%, 100%; root moves 0 0, 4px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 20%, 55%, 100%; root moves 0 0, 18px 0, 5px 0, 0 0
- shown during **verse**: openN 14-90%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- COCK: {'torso': 2, 'head': -2, 'legF': -10, 'shinF': 6, 'legN': 10, 'shinN': -3, 'fu': 30, 'ff': 126, 'fh': 6, 'nu': 14, 'nf': 132, 'nh': 4}
- HALF: {'torso': 2, 'head': 2, 'legF': -10, 'shinF': 6, 'legN': 10, 'shinN': -3, 'fu': 36, 'ff': 128, 'fh': 6, 'nu': 22, 'nf': 118, 'nh': 4}
- HIT: {'torso': 12, 'head': 15, 'legF': -14, 'shinF': 9, 'legN': 16, 'shinN': 4, 'fu': 10, 'ff': 80, 'fh': 6, 'nu': 4, 'nf': 90, 'nh': 4}
- HOOKP: {'torso': -16, 'head': -6, 'legF': -16, 'shinF': 8, 'legN': 20, 'shinN': -6, 'fu': 30, 'ff': 128, 'fh': 6, 'nu': 94, 'nf': 18, 'nh': 0}
- JAB: {'torso': -10, 'head': -6, 'legF': -14, 'shinF': 8, 'legN': 14, 'shinN': -3, 'fu': 36, 'ff': 128, 'fh': 6, 'nu': 86, 'nf': 4, 'nh': 0}
- SHELL: {'torso': 6, 'head': 4, 'legF': -6, 'shinF': 6, 'legN': 12, 'shinN': -3, 'fu': 48, 'ff': 128, 'fh': 6, 'nu': 36, 'nf': 132, 'nh': 4}
- STAND: {'torso': -3, 'head': -4, 'legF': -10, 'shinF': 6, 'legN': 10, 'shinN': -3, 'fu': 36, 'ff': 128, 'fh': 6, 'nu': 22, 'nf': 118, 'nh': 4}
- TAP: {'torso': 3, 'head': 16, 'legF': -10, 'shinF': 6, 'legN': 10, 'shinN': -3, 'fu': 4, 'ff': 12, 'fh': 0, 'nu': 8, 'nf': 102, 'nh': -24}
- VERSE: {'torso': 3, 'head': 16, 'legF': -10, 'shinF': 6, 'legN': 10, 'shinN': -3, 'fu': 4, 'ff': 12, 'fh': 0, 'nu': 8, 'nf': 112, 'nh': -30}

## User photos (Pinterest, December 7, 2026; private prototype only)
- `pin_ch_pin.png`: a big, smiling man in a pinstripe suit by a brick wall, holding his hat (the head, mirrored, with the upper face in solid shadow; the torso, both sleeves and both thighs, cut by hand because a second man's shoulder shows behind his right arm).
- `pin_ch_tape.png`: a taped fist (both punching fists).
- `pin_ch_wrap.png`: hands wrapping tape (the open hand for Verse).
- Sent but not used: a guard stance and a boxer in the ring (both famous people: bodies only, if ever), a suit portrait from the Library of Congress, a portrait of a famous actor (never his face), and a brown double-breasted suit walking (a famous person: clothes only, if ever). Shins and shoes are the shared parts-bin pieces (`BIN["g_shin"]`).
