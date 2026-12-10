# Pickpocket: rig and cut list

Street enemy. Small and quick: cap pulled down, a short belted mac, loose hands. Lifts your cash and runs. Faces left. 13 joints plus the coat's skirt hinged at the belt.

- **Board:** "Pickpocket" (`project/Puppet-pickpocket.dc.html`) on the Design canvas "Darkroom", in the Puppets row. Built December 7, 2026.
- **Finish:** handled paper (Look.md): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px.
- **Pipeline** (in the GD repo under `darkroom/puppets/opponents/`, with the files added for this group): `skel.py` (shared skeleton and parts bin), `cut.py <rig module>` (cut and print), `preview.py`, `build.py <board module>` (one puppet or a group on one board), `look.py` (local render). New options in `cut.py`: `blackout` (a brim's shadow printed as solid ink above a line, so no eye can show) and a third `shade` value (how dark the shadow goes).

Rig module `rig_pick`; layer offset 60, 0; height scale 0.88 (Kessler = 1).

### Joints (name, parent, pivot in board px)

- root (none) 430,930
- legF (root) 409,530.1
- shinF (legF) 405.5,713.1
- legN (root) 451,530.1
- shinN (legN) 456.3,713.1
- torso (root) 430,519.5
- fu (torso) 350,357.6
- ff (fu) 341.2,484.3
- fh (ff) 337.7,602.2
- head (torso) 430,325.9
- nu (torso) 494,357.6
- nf (nu) 502.8,484.3
- nh (nf) 501,602.2
- sU (torso) 430,514.1

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **thighF** (z 0, joint `legF`): Adobe Stock #253014145 (walking man; Kessler's parts bin). a (958, 1010) → (409, 530.1), b (985, 1485) → (405.5, 713.1), width scale 0.6, caps [((985, 1485), 62)]; flip. Ink (0.74, 0.14, 0.08). Polygon: [(820, 980), (1095, 980), (1100, 1250), (1085, 1480), (1040, 1530), (930, 1530), (880, 1470), (860, 1300)]. Asset `/_blob/0ab6c29a06c8714ed40e66510ecdaf8c`.
- **shinF** (z 1, joint `shinF`): Adobe Stock #237138073 (leaning legs; Kessler's parts bin). a (975, 790) → (405.5, 713.1), b (930, 1260) → (402, 868), width scale 0.78, caps [((975, 790), 70)]; flip. Ink (0.72, 0.14, 0.09). Polygon: [(870, 760), (1110, 760), (1100, 1000), (1040, 1250), (1048, 1390), (1035, 1505), (782, 1505), (788, 1330), (838, 1250), (872, 1000)]. Asset `/_blob/4156e905bc7d20017397e95efd58334b`.
- **thighN** (z 2, joint `legN`): Adobe Stock #815047120 (man with arms crossed; Kessler's parts bin). a (785, 1030) → (451, 530.1), b (790, 1565) → (456.3, 713.1), width scale 0.88, caps [((790, 1565), 64)]. Ink (0.7, 0.15, 0.1). Polygon: [(690, 1000), (880, 1000), (875, 1250), (860, 1560), (820, 1625), (730, 1625), (700, 1560), (690, 1300)]. Asset `/_blob/5323924e68d70ad9678ef2ee146f865b`.
- **shinN** (z 3, joint `shinN`): Adobe Stock #815047120 (man with arms crossed; Kessler's parts bin). a (790, 1560) → (456.3, 713.1), b (850, 2040) → (461.6, 868), width scale 0.78, caps [((790, 1560), 64)]. Ink (0.68, 0.15, 0.1). Polygon: [(700, 1480), (890, 1480), (905, 1700), (912, 1950), (935, 2060), (935, 2200), (870, 2235), (690, 2235), (675, 2160), (760, 2060), (780, 1950), (745, 1700)]. Asset `/_blob/7afa5e429fe74356672e965e526e813e`.
- **upperF** (z 4, joint `fu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (350, 357.6), b (1012, 965) → (341.2, 484.3), width scale 0.9, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/9ef3573d8f9f2aeb2bc1cc9e8bd56943`.
- **foreF** (z 5, joint `ff`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (341.2, 484.3), b (1044, 1285) → (337.7, 602.2), width scale 0.9, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/65cb9c92c439d4d8203d50d39e40d8dc`.
- **handF** (z 6, joint `fh`): Adobe Stock #175281819 (security guard in a black suit). a (1044, 1285) → (337.7, 602.2), b (1040, 1385) → (337.7, 646.2), width scale 1.0, caps [((1044, 1285), 44)]; border. Ink (0.3, 0.3, 0.2). Polygon: [(992, 1262), (1088, 1262), (1093, 1335), (1070, 1388), (1010, 1392), (986, 1340)]. Asset `/_blob/4afa6d65d5fd4204e346176390f07005`.
- **shirt** (z 7, joint `torso`): Adobe Stock #468714326 (man looking down under a tweed cap). a (700, 450) → (430, 327.9), b (700, 750) → (430, 405.9), width scale 1.0. Ink (0.6, 0.2, 0.1). Polygon: [(600, 440), (800, 400), (830, 520), (760, 760), (640, 760), (560, 560)]. Asset `/_blob/4f68e9d1e77fc323579cd6b381a6ea05`.
- **torso** (z 8, joint `torso`): Adobe Stock #1203325538 (four trench coats; AI-generated stock; Kessler's parts bin), white background knocked out. a (1495, 55) → (430, 329.9), b (1495, 495) → (430, 514.1), width scale 0.92; hole. Ink (0.6, 0.18, 0.12). Polygon: [(1395, 50), (1440, 35), (1555, 35), (1600, 60), (1640, 100), (1700, 150), (1710, 210), (1700, 330), (1690, 440), (1690, 508), (1300, 508), (1300, 440), (1290, 330), (1280, 210), (1290, 150), (1345, 100)]. Asset `/_blob/99b199537942f93768908ce3cad05caa`.
- **skirt** (z 9, joint `sU`): Adobe Stock #1203325538 (four trench coats; AI-generated stock; Kessler's parts bin), white background knocked out. a (1495, 490) → (430, 514.1), b (1495, 915) → (430, 626.1), width scale 1.5. Ink (0.62, 0.18, 0.11). Polygon: [(1300, 478), (1690, 478), (1722, 700), (1746, 915), (1495, 930), (1240, 915), (1266, 700)]. Asset `/_blob/cad7be75d60870a037d1cc58e7d4d3d3`.
- **head** (z 10, joint `head`): Adobe Stock #468714326 (man looking down under a tweed cap). a (690, 445) → (430, 325.9), b (640, 2) → (420, 213.9), width scale 1.0; border. Ink (0.4, 0.22, 0.2). Polygon: [(385, 150), (400, 60), (440, 0), (830, 0), (850, 60), (842, 130), (862, 142), (858, 210), (835, 262), (815, 272), (800, 330), (770, 400), (700, 442), (600, 452), (540, 420), (500, 360), (480, 282), (440, 266), (400, 230)]. Asset `/_blob/a9bece45e83479ea2821ec9e25566e75`.
- **upperN** (z 11, joint `nu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (494, 357.6), b (1012, 965) → (502.8, 484.3), width scale 0.95, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/4bb1e420cef3c673fbbe8c33405285c2`.
- **foreN** (z 12, joint `nf`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (502.8, 484.3), b (1044, 1285) → (501, 602.2), width scale 0.95, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/1e3590ade63656dfe6cda32681996149`.
- **handN** (z 13, joint `nh`): Adobe Stock #175281819 (security guard in a black suit). a (1044, 1285) → (501, 602.2), b (1040, 1385) → (501, 648.2), width scale 1.0, caps [((1044, 1285), 44)]; border. Ink (0.3, 0.3, 0.2). Polygon: [(992, 1262), (1088, 1262), (1093, 1335), (1070, 1388), (1010, 1392), (986, 1340)]. Asset `/_blob/362d0dc1fc3d33c2ccdb9f0a14acf8d4`.
- **liftN** (z 14, joint `nh`): Adobe Stock #454703316 (blacksmith, open hand; the dock heavy's photo). a (1892, 632) → (501, 602.2), b (2128, 392) → (501, 688.2), width scale 1.0, caps [((1892, 632), 58)]; border. Ink (0.42, 0.22, 0.16). Polygon: [(1822, 655), (1830, 430), (1855, 400), (1900, 450), (1960, 420), (2060, 358), (2130, 352), (2172, 380), (2172, 462), (2120, 522), (2050, 572), (1980, 622), (1930, 662), (1870, 672)]. Hidden at rest. Asset `/_blob/4a71b3bb484bc2fc3cae5c723245ede9`.
- **fistN** (z 15, joint `nh`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (690, 565) → (501, 602.2), b (1200, 565) → (501, 662.2), width scale 1.0, caps [((690, 565), 130)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800), (1000, 850), (800, 770), (600, 750)]. Hidden at rest. Asset `/_blob/0641ed8136f7c117acce565bca5699a3`.

### Moves

- **lift** (1.2s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%,44%, 60%,80%, 100%; root moves 0 0, -44px 0, 14px 0, 0 0
- **jab** (.7s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 24%, 42%,56%, 100%; root moves 0 0, 4px 0, -22px 0, 0 0
- **run** (1.8s, linear): keyframes 0%, 14%, 28%, 42%, 56%,80%, 100%; root moves 0 0, 40px 0, 130px 0, 230px 0, 420px 0, 420px 0, 0 0
- **trip** (.9s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%,52%, 100%; root moves 0 0, -26px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 34px 0, 8px 0, 0 0
- shown during **lift**: liftN 16-50%, fistN 50.2-88%; hidden: handN 16-88%
- shown during **jab**: fistN 14-80%; hidden: handN 14-80%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- DIP: {'torso': -20, 'head': -6, 'legF': -14, 'shinF': 16, 'legN': 24, 'shinN': -2, 'fu': -14, 'ff': 10, 'nu': 58, 'nf': -4, 'nh': -20, 'sU': 9.0}
- HALF: {'torso': 3, 'head': 3, 'legF': 3, 'shinF': -2, 'legN': -4, 'shinN': 3, 'fu': 8, 'ff': 14, 'nu': 8, 'nf': 16, 'sU': -8.8}
- HIT: {'torso': 17, 'head': 16, 'legF': -6, 'shinF': 6, 'legN': 10, 'shinN': 8, 'fu': -30, 'ff': -40, 'nu': -34, 'nf': -46, 'sU': -5.2}
- JABA: {'torso': 2, 'head': -3, 'legF': 3, 'shinF': -2, 'legN': -4, 'shinN': 3, 'fu': 22, 'ff': 60, 'nu': -16, 'nf': 92, 'sU': -4.2}
- JABB: {'torso': -13, 'head': -5, 'legF': -8, 'shinF': 5, 'legN': 14, 'shinN': -4, 'fu': 4, 'ff': 70, 'nu': 84, 'nf': 6, 'sU': 4.8}
- RUNA: {'torso': 14, 'head': 10, 'legF': 30, 'shinF': -44, 'legN': -26, 'shinN': -8, 'fu': 40, 'ff': 60, 'nu': -40, 'nf': 70, 'sU': -11.4}
- RUNB: {'torso': 14, 'head': 10, 'legF': -26, 'shinF': -8, 'legN': 30, 'shinN': -44, 'fu': -40, 'ff': 60, 'nu': 40, 'nf': 70, 'sU': -11.4}
- STAND: {'torso': -5, 'head': -3, 'legF': 3, 'shinF': -2, 'legN': -4, 'shinN': 3, 'fu': 8, 'ff': 14, 'nu': 8, 'nf': 16}
- TAKE: {'torso': 3, 'head': 3, 'legF': 3, 'shinF': -2, 'legN': -4, 'shinN': 6, 'fu': 18, 'ff': 20, 'nu': 4, 'nf': 112, 'nh': 10, 'sU': -4.8}
- TRIP: {'torso': 9, 'head': 4, 'legF': -6, 'shinF': 8, 'legN': 50, 'shinN': -22, 'fu': 30, 'ff': 30, 'nu': -24, 'nf': 30, 'sU': -8.4}

## Buttons on the board

LIFT (`lift`), JAB (`jab`), RUN (`run`), TRIP (`trip`), TAKE A HIT (`hit`)
