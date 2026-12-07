# Hired muscle: rig and cut list

Street enemy. Slow and huge: a bald brute in a black suit, a tenth taller than Kessler and much wider. He Winds up, then his next Swing hits double. Faces left. 13 joints.

- **Board:** "Hired muscle" (`project/Puppet-hired-muscle.dc.html`) on the Design canvas "Darkroom", in the Puppets row. Built December 7, 2026.
- **Finish:** handled paper (Look.md): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px.
- **Pipeline** (in the GD repo under `darkroom/puppets/opponents/`, with the files added for this group): `skel.py` (shared skeleton and parts bin), `cut.py <rig module>` (cut and print), `preview.py`, `build.py <board module>` (one puppet or a group on one board), `look.py` (local render). New options in `cut.py`: `blackout` (a brim's shadow printed as solid ink above a line, so no eye can show) and a third `shade` value (how dark the shadow goes).

Rig module `rig_muscle`; layer offset 30, 0; height scale 1.1 (Kessler = 1).

### Joints (name, parent, pivot in board px)

- root (none) 440,930
- legF (root) 404,445.6
- shinF (legF) 399.6,674.4
- legN (root) 476,445.6
- shinN (legN) 482.6,674.4
- torso (root) 440,432.4
- fu (torso) 312,238.8
- ff (fu) 301,397.2
- fh (ff) 296.6,544.6
- head (torso) 440,190.4
- nu (torso) 539.8,238.8
- nf (nu) 550.8,397.2
- nh (nf) 548.6,544.6

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **thighF** (z 0, joint `legF`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (404, 445.6), b (614, 1735) → (399.6, 674.4), width scale 1.25, caps [((614, 1735), 88)]. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (714, 1740), (690, 1790), (560, 1790), (525, 1740), (512, 1500)]. Asset `/_blob/daacf90e59361d17e38cc64dab410c4e`.
- **shinF** (z 1, joint `shinF`): Adobe Stock #175281819 (security guard in a black suit). a (614, 1735) → (399.6, 674.4), b (618, 2125) → (395.2, 868), width scale 1.15, caps [((614, 1735), 96)]. Ink (0.78, 0.13, 0.06). Polygon: [(515, 1680), (712, 1680), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900)]. Asset `/_blob/ac694650137ce1b136c6e6bd0f829da9`.
- **thighN** (z 2, joint `legN`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (476, 445.6), b (614, 1735) → (482.6, 674.4), width scale 1.32, caps [((614, 1735), 88)]. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (714, 1740), (690, 1790), (560, 1790), (525, 1740), (512, 1500)]. Asset `/_blob/b9278b9fc7e98f6bb10210649c28174e`.
- **shinN** (z 3, joint `shinN`): Adobe Stock #175281819 (security guard in a black suit). a (614, 1735) → (482.6, 674.4), b (618, 2125) → (489.2, 868), width scale 1.2, caps [((614, 1735), 96)]. Ink (0.78, 0.13, 0.06). Polygon: [(515, 1680), (712, 1680), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900)]. Asset `/_blob/6a148eb4300757ea59b78c52e2174a01`.
- **upperF** (z 4, joint `fu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (312, 238.8), b (1012, 965) → (301, 397.2), width scale 1.55, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/97242e928dab2b3cd711fd0856ff7431`.
- **foreF** (z 5, joint `ff`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (301, 397.2), b (1044, 1285) → (296.6, 544.6), width scale 1.5, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/53b72f85097e2181e745b4ed5798e346`.
- **fistF** (z 6, joint `fh`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (1690, 580) → (296.6, 544.6), b (1205, 580) → (296.6, 622.6), width scale 1.0, caps [((1690, 580), 110)]; flip, border. Ink (0.62, 0.2, 0.1). Polygon: [(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)]. Asset `/_blob/d5427a989edbbd9ade4901c3b99f08dd`.
- **openF** (z 7, joint `fh`): Adobe Stock #454703316 (blacksmith, open hand; the dock heavy's photo). a (1892, 632) → (296.6, 544.6), b (2128, 392) → (296.6, 656.6), width scale 1.0, caps [((1892, 632), 58)]; border. Ink (0.42, 0.22, 0.16). Polygon: [(1822, 655), (1830, 430), (1855, 400), (1900, 450), (1960, 420), (2060, 358), (2130, 352), (2172, 380), (2172, 462), (2120, 522), (2050, 572), (1980, 622), (1930, 662), (1870, 672)]. Hidden at rest. Asset `/_blob/075822ff3f62dd084018b3219c766244`.
- **torso** (z 8, joint `torso`): Adobe Stock #175281819 (the guard's jacket front: his clean half mirrored about the tie). a (781, 520) → (440, 194.4), b (781, 1300) → (440, 505.6), width scale 1.5; flare. Ink (0.72, 0.12, 0.06). Polygon: [(741, 505), (821, 505), (891, 540), (938, 572), (966, 615), (970, 700), (952, 780), (950, 900), (966, 1100), (976, 1295), (891, 1322), (781, 1332), (671, 1322), (586, 1295), (596, 1100), (612, 900), (610, 780), (592, 700), (596, 615), (624, 572), (671, 540)]. Asset `/_blob/49fb41409bbab8b7a16d8fd188a9cecb`.
- **head** (z 9, joint `head`): Adobe Stock #423792859 (bald man in profile). a (715, 1120) → (440, 190.4), b (470, 560) → (394, 32.4), width scale 1.0; flip, border, shade. Ink (0.6, 0.18, 0.12). Polygon: [(355, 760), (370, 640), (430, 570), (520, 535), (600, 530), (700, 550), (790, 580), (830, 610), (880, 640), (940, 670), (958, 700), (940, 725), (905, 735), (925, 760), (975, 775), (990, 800), (1000, 830), (1030, 860), (1028, 890), (990, 920), (950, 930), (900, 990), (860, 1040), (850, 1100), (855, 1160), (600, 1180), (560, 1100), (545, 1060), (520, 1040), (470, 1000), (400, 930), (365, 850)]. Asset `/_blob/ea5c62c52d4441528ebdb234d70d4bd3`.
- **upperN** (z 10, joint `nu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (539.8, 238.8), b (1012, 965) → (550.8, 397.2), width scale 1.6, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/daaf31dc0afb5848bad5f97ee0d13070`.
- **foreN** (z 11, joint `nf`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (550.8, 397.2), b (1044, 1285) → (548.6, 544.6), width scale 1.55, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/961b1bc0ad29e0c6907fbc8e241a3e1f`.
- **fistN** (z 12, joint `nh`): Adobe Stock #274548635 (raised fist; Kessler's parts bin). a (1255, 1150) → (548.6, 544.6), b (1250, 430) → (548.6, 628.6), width scale 1.0, caps [((1255, 1150), 150)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950), (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)]. Asset `/_blob/381b7bcdff63d4ae9b40efe97f1d2353`.
- **swingN** (z 13, joint `nh`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (690, 565) → (548.6, 544.6), b (1200, 565) → (548.6, 628.6), width scale 1.0, caps [((690, 565), 130)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800), (1000, 850), (800, 770), (600, 750)]. Hidden at rest. Asset `/_blob/6383c06f859f3a096bfd3560280b3cc4`.
- **openN** (z 14, joint `nh`): Adobe Stock #454703316 (blacksmith, open hand; the dock heavy's photo). a (1892, 632) → (548.6, 544.6), b (2128, 392) → (548.6, 662.6), width scale 1.0, caps [((1892, 632), 58)]; border. Ink (0.42, 0.22, 0.16). Polygon: [(1822, 655), (1830, 430), (1855, 400), (1900, 450), (1960, 420), (2060, 358), (2130, 352), (2172, 380), (2172, 462), (2120, 522), (2050, 572), (1980, 622), (1930, 662), (1870, 672)]. Hidden at rest. Asset `/_blob/981bf3b93225c406e6dfc230c51c097c`.

### Moves

- **shove** (1.2s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%,38%, 52%,70%, 100%; root moves 0 0, 6px 0, -30px 0, 0 0
- **windup** (1.7s, ease-in-out): keyframes 0%, 34%,78%, 100%; root moves 0 0, 10px 0, 0 0
- **swing** (1.25s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%, 46%,62%, 100%; root moves 0 0, 10px 0, -34px 0, 0 0
- **bearhug** (1.9s, ease-in-out): keyframes 0%, 24%,34%, 48%,58%, 70%,84%, 100%; root moves 0 0, -18px 0, -34px 0, -26px -6px, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 20%, 55%, 100%; root moves 0 0, 14px 0, 4px 0, 0 0
- shown during **shove**: openN 20-82%, openF 20-82%; hidden: fistN 20-82%, fistF 20-82%
- shown during **swing**: swingN 20-80%; hidden: fistN 20-80%
- shown during **bearhug**: openN 12-90%, openF 12-90%; hidden: fistN 12-90%, fistF 12-90%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- CLAMP: {'legF': -10, 'shinF': 6, 'legN': 16, 'shinN': -6, 'fu': 70, 'ff': 78, 'nu': 62, 'nf': 84, 'head': -8, 'torso': -13, 'nh': 10, 'fh': 10}
- COCK: {'legF': -4, 'shinF': -1, 'legN': 6, 'shinN': 2, 'fu': 30, 'ff': 92, 'nu': 38, 'nf': 96, 'head': 4, 'torso': 5}
- HALF: {'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 5, 'ff': 8, 'nu': 3, 'nf': 6, 'head': 3, 'torso': 3}
- HIT: {'legF': 2, 'shinF': -1, 'legN': 4, 'shinN': 4, 'fu': -14, 'ff': -20, 'nu': -16, 'nf': -22, 'head': 10, 'torso': 8}
- LIFT: {'legF': -10, 'shinF': 6, 'legN': 16, 'shinN': -6, 'fu': 66, 'ff': 90, 'nu': 58, 'nf': 96, 'head': 4, 'torso': 6, 'nh': 10, 'fh': 10}
- SHOVE: {'legF': -12, 'shinF': 6, 'legN': 18, 'shinN': -6, 'fu': 76, 'ff': 12, 'nu': 84, 'nf': 10, 'head': -4, 'torso': -11, 'nh': -30, 'fh': -30}
- STAND: {'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 5, 'ff': 8, 'nu': 3, 'nf': 6, 'head': 2}
- SWING: {'legF': -14, 'shinF': 8, 'legN': 22, 'shinN': -8, 'fu': -24, 'ff': -30, 'nu': 110, 'nf': 14, 'head': -6, 'torso': -15, 'nh': 8}
- WIDE: {'legF': -8, 'shinF': -1, 'legN': 14, 'shinN': -4, 'fu': 58, 'ff': 30, 'nu': 112, 'nf': -30, 'head': -3, 'torso': -6, 'nh': -20, 'fh': -20}
- WIND: {'legF': -7, 'shinF': 5, 'legN': 7, 'shinN': 2, 'fu': 16, 'ff': 24, 'nu': -62, 'nf': -46, 'head': 6, 'torso': 10, 'nh': -10}

## Buttons on the board

SHOVE (`shove`), WIND UP (`windup`), SWING (`swing`), BEAR HUG (`bearhug`), TAKE A HIT (`hit`)
