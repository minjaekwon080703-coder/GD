# The Deacon's men: rig and cut list

Ambushers at high Heat, and the Deacon's two bodyguards at his table (the same puppets). Two heavies in dark pinstripe suits and fedoras, a sap in the near fist, on one board. They share one body and differ in head, size and timing (manfac.py). Face left. The lighter rig: 9 joints.

- **Board:** "The Deacons men" (`project/Puppet-deacons-men.dc.html`) on the Design canvas "Darkroom", in the Puppets row. Built December 7, 2026.
- **Finish:** handled paper (Look.md): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px.
- **Pipeline** (in the GD repo under `darkroom/puppets/opponents/`, with the files added for this group): `skel.py` (shared skeleton and parts bin), `cut.py <rig module>` (cut and print), `preview.py`, `build.py <board module>` (one puppet or a group on one board), `look.py` (local render). New options in `cut.py`: `blackout` (a brim's shadow printed as solid ink above a line, so no eye can show) and a third `shade` value (how dark the shadow goes).

## Member `man2` (rig module `rig_man2`; layer offset 0, -4; height scale 1.04; acts 0.3 s after the first)

### Joints (name, parent, pivot in board px)

- root (none) 540,930
- legF (root) 512,468.6
- legN (root) 568,468.6
- torso (root) 540,456.2
- fu (torso) 431.8,269
- ff (fu) 421.4,418.7
- head (torso) 540,227.4
- nu (torso) 626.5,269
- nf (nu) 636.9,418.7

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **legF** (z 0, joint `legF`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (512, 468.6), b (618, 2125) → (503.7, 868), width scale 0.98. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/783ac1fdaa5aafbf114f49460069e922`.
- **legN** (z 1, joint `legN`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (568, 468.6), b (618, 2125) → (580.5, 868), width scale 1.04. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/f72c18e76c720c681b8b3ae99d467654`.
- **upperF** (z 2, joint `fu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (431.8, 269), b (1012, 965) → (421.4, 418.7), width scale 1.2, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/07fd6560bce7ffd2b35b712ce95c85ea`.
- **foreF** (z 3, joint `ff`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (421.4, 418.7), b (1044, 1285) → (417.3, 558.1), width scale 1.15, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/4ff83baa96ee52065c056064e04f3f98`.
- **fistF** (z 4, joint `ff`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (1690, 580) → (417.3, 558.1), b (1205, 580) → (417.3, 628.82), width scale 1.0, caps [((1690, 580), 110)]; flip, border. Ink (0.62, 0.2, 0.1). Polygon: [(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)]. Asset `/_blob/a70137bf8bcea290a59196e11a3e308e`.
- **torso** (z 5, joint `torso`): Adobe Stock #285033859 (man in a black fedora and pinstripe suit). a (1205, 530) → (540, 231.4), b (1180, 1430) → (540, 508.6), width scale 1.12. Ink (0.74, 0.13, 0.07). Polygon: [(1120, 520), (1290, 520), (1400, 620), (1440, 700), (1442, 1000), (1460, 1300), (1440, 1422), (1000, 1442), (900, 1380), (860, 1100), (840, 800), (870, 640), (960, 560)]. Asset `/_blob/556c927adf5c54bc2dfbb2611c258c2f`.
- **head** (z 6, joint `head`): Adobe Stock #143525437 (noir figure in fedora and trench coat; Kessler's parts bin). a (800, 1000) → (540, 227.4), b (770, 238) → (533.76, 65.16), width scale 1.0; border. Ink (0.6, 0.2, 0.12). Polygon: [(450, 590), (480, 520), (560, 460), (610, 430), (615, 330), (640, 270), (700, 240), (820, 235), (900, 250), (940, 330), (960, 420), (1040, 470), (1110, 530), (1126, 590), (1100, 650), (1000, 720), (985, 800), (960, 900), (900, 975), (800, 992), (720, 970), (660, 900), (620, 800), (610, 730), (520, 680)]. Asset `/_blob/b98e4318f5e3e0bdfbaf0a167712cff7`.
- **upperN** (z 7, joint `nu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (626.5, 269), b (1012, 965) → (636.9, 418.7), width scale 1.25, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/751bb2b88d11e142fbcff4902b6ad55b`.
- **foreN** (z 8, joint `nf`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (636.9, 418.7), b (1044, 1285) → (634.8, 558.1), width scale 1.2, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/dff17c7fec96efc07ec0b6326ca93117`.
- **sap** (z 9, joint `nf`): Adobe Stock #251581650 (wooden staff). a (730, 130) → (640.8, 599.7), b (990, 130) → (593.2, 657.94), width scale 3.2. Ink (0.85, 0.1, 0.03). Polygon: [(700, 90), (1010, 90), (1010, 175), (700, 175)]. Asset `/_blob/284e8f9ea9db6a710a12af8d558f4b76`.
- **fistN** (z 10, joint `nf`): Adobe Stock #274548635 (raised fist; Kessler's parts bin). a (1255, 1150) → (634.8, 558.1), b (1250, 430) → (634.8, 632.98), width scale 1.0, caps [((1255, 1150), 150)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950), (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)]. Asset `/_blob/a9cea554d35dfbf3ffd64ff26e495028`.

### Moves

- **sap** (1s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%, 46%,60%, 100%; root moves 0 0, 8px 0, -26px 0, 0 0
- **hold** (1.6s, ease-in-out): keyframes 0%, 26%,36%, 50%,80%, 100%; root moves 0 0, -18px 0, -32px 0, 0 0
- **message** (2.2s, ease-in-out): keyframes 0%, 24%, 36%, 48%, 60%, 72%,82%, 100%; root moves 0 0, -22px 0, 0 0
- **workover** (1.5s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 16%, 28%,34%, 48%, 60%,70%, 100%; root moves 0 0, 6px 0, -26px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 26px 0, 8px 0, 0 0

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- HALF: {'torso': 5, 'head': 4, 'legF': 2, 'legN': -3, 'fu': 4, 'ff': 8, 'nu': 8, 'nf': 22}
- HIT: {'torso': 14, 'head': 14, 'legF': -6, 'legN': 10, 'fu': -26, 'ff': -34, 'nu': -28, 'nf': -30}
- HOLDA: {'torso': -8, 'head': -4, 'legF': -8, 'legN': 14, 'fu': 70, 'ff': 20, 'nu': 96, 'nf': -16}
- HOLDB: {'torso': -13, 'head': -8, 'legF': -10, 'legN': 16, 'fu': 72, 'ff': 70, 'nu': 64, 'nf': 78}
- MSGA: {'torso': -12, 'head': -9, 'legF': -8, 'legN': 12, 'fu': 66, 'ff': 34, 'nu': 4, 'nf': 30}
- MSGB: {'torso': -12, 'head': -9, 'legF': -8, 'legN': 12, 'fu': 74, 'ff': 14, 'nu': 4, 'nf': 30}
- SAPA: {'torso': 8, 'head': 4, 'legF': -5, 'legN': 6, 'fu': 14, 'ff': 20, 'nu': 142, 'nf': 50}
- SAPB: {'torso': -12, 'head': -6, 'legF': -12, 'legN': 18, 'fu': -14, 'ff': -8, 'nu': 58, 'nf': 18}
- STAND: {'torso': 1, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 4, 'ff': 8, 'nu': 8, 'nf': 22}

## Member `man1` (rig module `rig_man1`; layer offset 0, 4; height scale 1.0; acts 0.0 s after the first)

### Joints (name, parent, pivot in board px)

- root (none) 340,930
- legF (root) 312,484
- legN (root) 368,484
- torso (root) 340,472
- fu (torso) 236,292
- ff (fu) 226,436
- head (torso) 340,252
- nu (torso) 423.2,292
- nf (nu) 433.2,436

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **legF** (z 0, joint `legF`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (312, 484), b (618, 2125) → (304, 868), width scale 0.98. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/0956613986b08e59573ece7f28a1cec3`.
- **legN** (z 1, joint `legN`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (368, 484), b (618, 2125) → (380, 868), width scale 1.04. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/8951c0625e5917cd542d05dfde6c5ea5`.
- **upperF** (z 2, joint `fu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (236, 292), b (1012, 965) → (226, 436), width scale 1.2, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/c98e2a94a148bf90011f043a85fb7ca8`.
- **foreF** (z 3, joint `ff`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (226, 436), b (1044, 1285) → (222, 570), width scale 1.15, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/24167bee601f18352c640c6cd976db46`.
- **fistF** (z 4, joint `ff`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (1690, 580) → (222, 570), b (1205, 580) → (222, 638), width scale 1.0, caps [((1690, 580), 110)]; flip, border. Ink (0.62, 0.2, 0.1). Polygon: [(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)]. Asset `/_blob/7e66e621265ece7cadb0c9e278486d2f`.
- **torso** (z 5, joint `torso`): Adobe Stock #285033859 (man in a black fedora and pinstripe suit). a (1205, 530) → (340, 256), b (1180, 1430) → (340, 524), width scale 1.12. Ink (0.74, 0.13, 0.07). Polygon: [(1120, 520), (1290, 520), (1400, 620), (1440, 700), (1442, 1000), (1460, 1300), (1440, 1422), (1000, 1442), (900, 1380), (860, 1100), (840, 800), (870, 640), (960, 560)]. Asset `/_blob/e01c83ab55cff423853e492e9383c729`.
- **head** (z 6, joint `head`): Adobe Stock #285033859 (man in a black fedora and pinstripe suit). a (1215, 532) → (340, 252), b (1228, 86) → (342, 102), width scale 1.0; border, shade, blackout. Ink (0.62, 0.16, 0.12). Polygon: [(995, 300), (1010, 270), (1090, 240), (1100, 180), (1120, 110), (1170, 88), (1260, 85), (1310, 110), (1340, 180), (1350, 235), (1430, 245), (1452, 280), (1440, 312), (1380, 340), (1356, 346), (1350, 400), (1320, 440), (1290, 522), (1150, 532), (1120, 470), (1100, 420), (1095, 350), (1050, 346)]. Asset `/_blob/8380aac73804d1e47901d88c5d27f638`.
- **upperN** (z 7, joint `nu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (423.2, 292), b (1012, 965) → (433.2, 436), width scale 1.25, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/df6315759b9f27c8616c4bf7f95cb124`.
- **foreN** (z 8, joint `nf`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (433.2, 436), b (1044, 1285) → (431.2, 570), width scale 1.2, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/0802714c84384d39e0e4a1f982b2c8b8`.
- **sap** (z 9, joint `nf`): Adobe Stock #251581650 (wooden staff). a (730, 130) → (437.2, 610), b (990, 130) → (391.2, 666), width scale 3.2. Ink (0.85, 0.1, 0.03). Polygon: [(700, 90), (1010, 90), (1010, 175), (700, 175)]. Asset `/_blob/cee13da00ddaacec38f19c231d0ddb95`.
- **fistN** (z 10, joint `nf`): Adobe Stock #274548635 (raised fist; Kessler's parts bin). a (1255, 1150) → (431.2, 570), b (1250, 430) → (431.2, 642), width scale 1.0, caps [((1255, 1150), 150)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950), (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)]. Asset `/_blob/ee94eba51c981c802fba01e2c5c799cd`.

### Moves

- **sap** (1s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%, 46%,60%, 100%; root moves 0 0, 8px 0, -26px 0, 0 0
- **hold** (1.6s, ease-in-out): keyframes 0%, 26%,36%, 50%,80%, 100%; root moves 0 0, -18px 0, -32px 0, 0 0
- **message** (2.2s, ease-in-out): keyframes 0%, 24%, 36%, 48%, 60%, 72%,82%, 100%; root moves 0 0, -22px 0, 0 0
- **workover** (1.5s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 16%, 28%,34%, 48%, 60%,70%, 100%; root moves 0 0, 6px 0, -26px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 26px 0, 8px 0, 0 0

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- HALF: {'torso': 5, 'head': 4, 'legF': 2, 'legN': -3, 'fu': 4, 'ff': 8, 'nu': 8, 'nf': 22}
- HIT: {'torso': 14, 'head': 14, 'legF': -6, 'legN': 10, 'fu': -26, 'ff': -34, 'nu': -28, 'nf': -30}
- HOLDA: {'torso': -8, 'head': -4, 'legF': -8, 'legN': 14, 'fu': 70, 'ff': 20, 'nu': 96, 'nf': -16}
- HOLDB: {'torso': -13, 'head': -8, 'legF': -10, 'legN': 16, 'fu': 72, 'ff': 70, 'nu': 64, 'nf': 78}
- MSGA: {'torso': -12, 'head': -9, 'legF': -8, 'legN': 12, 'fu': 66, 'ff': 34, 'nu': 4, 'nf': 30}
- MSGB: {'torso': -12, 'head': -9, 'legF': -8, 'legN': 12, 'fu': 74, 'ff': 14, 'nu': 4, 'nf': 30}
- SAPA: {'torso': 8, 'head': 4, 'legF': -5, 'legN': 6, 'fu': 14, 'ff': 20, 'nu': 142, 'nf': 50}
- SAPB: {'torso': -12, 'head': -6, 'legF': -12, 'legN': 18, 'fu': -14, 'ff': -8, 'nu': 58, 'nf': 18}
- STAND: {'torso': 1, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 4, 'ff': 8, 'nu': 8, 'nf': 22}

## Buttons on the board

SAP (`sap`), HOLD HIM (`hold`), MESSAGE (`message`), WORK HIM OVER (`workover`), TAKE A HIT (`hit`)
