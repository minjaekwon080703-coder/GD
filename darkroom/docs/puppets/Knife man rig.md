# Knife man: rig and cut list

Street enemy. Thin, in a long dark overcoat and a flat cap, a stiletto in his near hand. Faces left. 13 joints plus a coat skirt hinged at the waist and mid-thigh; the skirt turns back part of the way when he leans (hang() in skel.py).

- **Board:** "Knife man" (`project/Puppet-knife-man.dc.html`) on the Design canvas "Darkroom", in the Puppets row. Built December 7, 2026.
- **Finish:** handled paper (Look.md): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px.
- **Pipeline** (in the GD repo under `darkroom/puppets/opponents/`, with the files added for this group): `skel.py` (shared skeleton and parts bin), `cut.py <rig module>` (cut and print), `preview.py`, `build.py <board module>` (one puppet or a group on one board), `look.py` (local render). New options in `cut.py`: `blackout` (a brim's shadow printed as solid ink above a line, so no eye can show) and a third `shade` value (how dark the shadow goes).

Rig module `rig_knife`; layer offset 40, 0; height scale 0.97 (Kessler = 1).

### Joints (name, parent, pivot in board px)

- root (none) 430,930
- legF (root) 407,495.5
- shinF (legF) 403.1,697.3
- legN (root) 453,495.5
- shinN (legN) 458.8,697.3
- torso (root) 430,483.9
- fu (torso) 340,307.3
- ff (fu) 330.3,447
- fh (ff) 326.4,577
- head (torso) 430,270.5
- nu (torso) 502,307.3
- nf (nu) 511.7,447
- nh (nf) 509.8,577
- sU (torso) 430,481.5
- sL (sU) 430,591.5

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **thighF** (z 0, joint `legF`): Adobe Stock #253014145 (walking man; Kessler's parts bin). a (958, 1010) → (407, 495.5), b (985, 1485) → (403.1, 697.3), width scale 0.62, caps [((985, 1485), 62)]; flip. Ink (0.74, 0.14, 0.08). Polygon: [(820, 980), (1095, 980), (1100, 1250), (1085, 1480), (1040, 1530), (930, 1530), (880, 1470), (860, 1300)]. Asset `/_blob/f3f3838241798013e6ecf3ffd7e1321e`.
- **shinF** (z 1, joint `shinF`): Adobe Stock #237138073 (leaning legs; Kessler's parts bin). a (975, 790) → (403.1, 697.3), b (930, 1260) → (399.2, 868), width scale 0.8, caps [((975, 790), 70)]; flip. Ink (0.72, 0.14, 0.09). Polygon: [(870, 760), (1110, 760), (1100, 1000), (1040, 1250), (1048, 1390), (1035, 1505), (782, 1505), (788, 1330), (838, 1250), (872, 1000)]. Asset `/_blob/d20e45f2b0edfaab088611a5e4b7d2ca`.
- **thighN** (z 2, joint `legN`): Adobe Stock #815047120 (man with arms crossed; Kessler's parts bin). a (785, 1030) → (453, 495.5), b (790, 1565) → (458.8, 697.3), width scale 0.92, caps [((790, 1565), 64)]. Ink (0.7, 0.15, 0.1). Polygon: [(690, 1000), (880, 1000), (875, 1250), (860, 1560), (820, 1625), (730, 1625), (700, 1560), (690, 1300)]. Asset `/_blob/4f6c15cae49e36b7ad3f1a3153d82a84`.
- **shinN** (z 3, joint `shinN`): Adobe Stock #815047120 (man with arms crossed; Kessler's parts bin). a (790, 1560) → (458.8, 697.3), b (850, 2040) → (464.6, 868), width scale 0.8, caps [((790, 1560), 64)]. Ink (0.68, 0.15, 0.1). Polygon: [(700, 1480), (890, 1480), (905, 1700), (912, 1950), (935, 2060), (935, 2200), (870, 2235), (690, 2235), (675, 2160), (760, 2060), (780, 1950), (745, 1700)]. Asset `/_blob/fa9d6b9cb5d168da6c3badd9e90071ba`.
- **upperF** (z 4, joint `fu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (340, 307.3), b (1012, 965) → (330.3, 447), width scale 0.95, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/32c4db8a5c4b305804fc00375eb392c0`.
- **foreF** (z 5, joint `ff`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (330.3, 447), b (1044, 1285) → (326.4, 577), width scale 0.95, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/dbc9482de5780185a51e4e732c8fe194`.
- **fistF** (z 6, joint `fh`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (1690, 580) → (326.4, 577), b (1205, 580) → (326.4, 639), width scale 1.0, caps [((1690, 580), 110)]; flip, border. Ink (0.62, 0.2, 0.1). Polygon: [(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)]. Asset `/_blob/213fd022666ceb7cb71b5191d674987f`.
- **torso** (z 7, joint `torso`): Adobe Stock #164677825 (1920s man in a flat cap and overcoat; the dock heavy's photo). a (1000, 480) → (430, 274.5), b (1010, 1100) → (430, 491.5), width scale 0.9. Ink (0.74, 0.14, 0.08). Polygon: [(880, 468), (1120, 468), (1240, 520), (1330, 580), (1342, 700), (1322, 900), (1332, 1100), (770, 1100), (760, 900), (740, 700), (750, 580), (830, 520)]. Asset `/_blob/4284d5fef75b6e2d1516e338b68a0b60`.
- **skirtL** (z 8, joint `sL`): Adobe Stock #164677825 (1920s man in a flat cap and overcoat; the dock heavy's photo). a (1040, 1390) → (430, 591.5), b (1040, 1690) → (430, 695.5), width scale 0.9; no key light. Ink (0.8, 0.12, 0.06). Polygon: [(742, 1350), (1352, 1350), (1362, 1500), (1372, 1700), (728, 1700), (736, 1500)]. Asset `/_blob/c36ec0217d25f23e6ac03ca89e76e6ee`.
- **skirtU** (z 9, joint `sU`): Adobe Stock #164677825 (1920s man in a flat cap and overcoat; the dock heavy's photo). a (1040, 1060) → (430, 481.5), b (1040, 1390) → (430, 591.5), width scale 0.9; seam, no key light. Ink (0.8, 0.12, 0.06). Polygon: [(770, 1040), (1330, 1040), (1346, 1250), (1352, 1410), (742, 1410), (752, 1250)]. Asset `/_blob/24e482ea2154ff345650dc69215d17ca`.
- **head** (z 10, joint `head`): Adobe Stock #355559565 (man in a long coat tipping his flat cap). a (1728, 445) → (430, 270.5), b (1742, 64) → (426, 136.5), width scale 1.0; border, shade. Ink (0.55, 0.2, 0.14). Polygon: [(1600, 172), (1620, 110), (1680, 70), (1760, 64), (1822, 108), (1846, 180), (1840, 258), (1816, 290), (1812, 340), (1790, 400), (1745, 442), (1690, 442), (1652, 402), (1640, 340), (1640, 300), (1602, 292)]. Asset `/_blob/7e7648d5e63c2615e139d40a6259f6d4`.
- **upperN** (z 11, joint `nu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (502, 307.3), b (1012, 965) → (511.7, 447), width scale 1.0, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/9496ca04f215da82f409a57d45a38db7`.
- **foreN** (z 12, joint `nf`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (511.7, 447), b (1044, 1285) → (509.8, 577), width scale 1.0, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/537dca5c77f75c2d5dae2dd6adf89ec4`.
- **knife** (z 13, joint `nh`): Adobe Stock #95953905 (switchblade). a (850, 400) → (507.8, 611), b (80, 392) → (439.8, 677), width scale 1.15; border. Ink (0.25, 0.25, 0.25). Polygon: [(60, 395), (200, 368), (470, 362), (550, 366), (600, 340), (645, 325), (655, 360), (1040, 352), (1105, 345), (1120, 400), (1105, 458), (1040, 446), (660, 440), (645, 476), (612, 470), (600, 444), (470, 436), (200, 420)]. Asset `/_blob/09e443afe8eca37593e9ef81556442b3`.
- **fistN** (z 14, joint `nh`): Adobe Stock #274548635 (raised fist; Kessler's parts bin). a (1255, 1150) → (509.8, 577), b (1250, 430) → (509.8, 643), width scale 1.0, caps [((1255, 1150), 150)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950), (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)]. Asset `/_blob/c8a6a48d92432e06b26bc8bc4688df4d`.

### Moves

- **cut** (.8s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 26%, 44%,58%, 100%; root moves 0 0, 6px 0, -24px 0, 0 0
- **feint** (1.3s, ease-in-out): keyframes 0%, 28%,40%, 58%,74%, 100%; root moves 0 0, -18px 0, 8px 0, 0 0
- **lunge** (1.1s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 22%, 42%,64%, 100%; root moves 0 0, 10px 0, -52px 0, 0 0
- **twist** (1.4s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 24%,36%, 50%,74%, 100%; root moves 0 0, -30px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 30px 0, 8px 0, 0 0

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- CUTA: {'torso': 3, 'head': 0, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 14, 'ff': 22, 'nu': -18, 'nf': 96, 'nh': 10, 'sU': -1.3}
- CUTB: {'torso': -12, 'head': -6, 'legF': -8, 'shinF': 4, 'legN': 14, 'shinN': -4, 'fu': -10, 'ff': 4, 'nu': 74, 'nf': 6, 'nh': -34, 'sU': 2.0, 'sL': -5}
- FEINTA: {'torso': -9, 'head': -5, 'legF': -5, 'shinF': -1, 'legN': 10, 'shinN': -3, 'fu': 6, 'ff': 10, 'nu': 44, 'nf': 30, 'nh': -16, 'sU': 1.3, 'sL': -3}
- FEINTB: {'torso': 4, 'head': 2, 'legF': 2, 'shinF': -1, 'legN': -6, 'shinN': 6, 'fu': 16, 'ff': 26, 'nu': -4, 'nf': 78, 'nh': 4, 'sU': -0.9, 'sL': 5}
- HALF: {'torso': 5, 'head': 4, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 6, 'ff': 10, 'nu': 12, 'nf': 40, 'nh': -6, 'sU': -7.4, 'sL': -5}
- HIT: {'torso': 17, 'head': 16, 'legF': -6, 'shinF': 6, 'legN': 10, 'shinN': 8, 'fu': -32, 'ff': -40, 'nu': -30, 'nf': 10, 'nh': -6, 'sU': -5.0, 'sL': 9}
- LUNGE: {'torso': -22, 'head': -4, 'legF': -22, 'shinF': 12, 'legN': 34, 'shinN': -16, 'fu': -30, 'ff': -16, 'nu': 96, 'nf': 2, 'nh': -18, 'sU': 4.5, 'sL': -8}
- STAB: {'torso': -14, 'head': -6, 'legF': -12, 'shinF': 6, 'legN': 20, 'shinN': -8, 'fu': 6, 'ff': 10, 'nu': 82, 'nf': 8, 'nh': -6, 'sU': 4.1, 'sL': -3}
- STAND: {'torso': -3, 'head': -3, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 6, 'ff': 10, 'nu': 12, 'nf': 40, 'nh': -6}
- TWIST: {'torso': -14, 'head': -6, 'legF': -12, 'shinF': 6, 'legN': 20, 'shinN': -8, 'fu': 6, 'ff': 10, 'nu': 82, 'nf': 14, 'nh': -62, 'sU': 4.1, 'sL': -3}

## Buttons on the board

CUT (`cut`), FEINT (`feint`), LUNGE (`lunge`), TWIST (`twist`), TAKE A HIT (`hit`)
