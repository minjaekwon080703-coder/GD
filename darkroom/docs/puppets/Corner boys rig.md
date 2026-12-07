# Corner boys: rig and cut list

Street enemies: three weak kids in caps, waistcoats and rolled shirtsleeves, all on one board. They share one body and differ in head, size and timing (boyfac.py makes each from a head name, a centre x, a scale and a delay). Face left. The lighter rig: 9 joints (hips, shoulders, elbows, neck; no knees or wrists; the hand and the jab fist both ride on the forearm).

- **Board:** "Corner boys" (`project/Puppet-corner-boys.dc.html`) on the Design canvas "Darkroom", in the Puppets row. Built December 7, 2026.
- **Finish:** handled paper (Look.md): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px.
- **Pipeline** (in the GD repo under `darkroom/puppets/opponents/`, with the files added for this group): `skel.py` (shared skeleton and parts bin), `cut.py <rig module>` (cut and print), `preview.py`, `build.py <board module>` (one puppet or a group on one board), `look.py` (local render). New options in `cut.py`: `blackout` (a brim's shadow printed as solid ink above a line, so no eye can show) and a third `shade` value (how dark the shadow goes).

## Member `boy3` (rig module `rig_boy3`; layer offset 0, -6; height scale 0.84; acts 0.44 s after the first)

### Joints (name, parent, pivot in board px)

- root (none) 580,930
- legF (root) 560,545.4
- legN (root) 600,545.4
- torso (root) 580,535.4
- fu (torso) 506.5,380.8
- ff (fu) 498.1,501.8
- head (torso) 580,350.6
- nu (torso) 638.8,380.8
- nf (nu) 647.2,501.8

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **legF** (z 0, joint `legF`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (560, 545.4), b (618, 2125) → (553.3, 868), width scale 0.72. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/6713276c3b197abee4368aaf1d2d6222`.
- **legN** (z 1, joint `legN`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (600, 545.4), b (618, 2125) → (610.1, 868), width scale 0.78. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/40d08042d3335fe22f6d0a3632564d7a`.
- **upperF** (z 2, joint `fu`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (760, 1040) → (506.5, 380.8), b (770, 1570) → (498.1, 501.8), width scale 1.0, caps [((760, 1040), 75), ((770, 1570), 80)]. Ink (0.2, 0.2, 0.3). Polygon: [(690, 1000), (800, 990), (830, 1100), (850, 1400), (865, 1560), (830, 1632), (700, 1632), (678, 1560), (680, 1300), (685, 1100)]. Asset `/_blob/8def7cdf62991e6be00c1b7c6ec48582`.
- **foreF** (z 3, joint `ff`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (770, 1570) → (498.1, 501.8), b (800, 2020) → (494.7, 614.3), width scale 1.0, caps [((770, 1570), 80)]. Ink (0.3, 0.3, 0.25). Polygon: [(700, 1560), (860, 1560), (850, 1700), (845, 1850), (855, 2010), (800, 2052), (745, 2010), (725, 1850), (705, 1700)]. Asset `/_blob/855f4825fa2aa563ee704b9f1ba007fe`.
- **handF** (z 4, joint `ff`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (800, 2020) → (494.7, 614.3), b (870, 2320) → (499.7, 664.7), width scale 1.0, caps [((800, 2020), 55)]; border. Ink (0.3, 0.3, 0.25). Polygon: [(745, 1980), (860, 1980), (905, 2080), (925, 2200), (920, 2300), (900, 2332), (860, 2322), (800, 2280), (765, 2220), (750, 2100)]. Asset `/_blob/eaeb048010fe3d9b5896cb6445ce5ee5`.
- **torso** (z 5, joint `torso`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (1085, 880) → (580, 354.6), b (1085, 1800) → (580, 559.4), width scale 1.25. Ink (0.45, 0.25, 0.14). Polygon: [(980, 850), (1180, 860), (1260, 930), (1322, 1000), (1326, 1300), (1320, 1700), (1300, 1790), (1160, 1822), (1060, 1812), (840, 1772), (835, 1500), (825, 1200), (800, 1010), (870, 950)]. Asset `/_blob/81193ac611aa7ab969bcbcf3ffc887eb`.
- **head** (z 6, joint `head`): Adobe Stock #164677825 (1920s man in a flat cap and overcoat; the dock heavy's photo). a (1008, 486) → (580, 350.6), b (1004, 128) → (575.8, 226.7), width scale 1.0; flip, border, shade, clahe. Ink (0.38, 0.24, 0.18). Polygon: [(893, 235), (920, 180), (965, 140), (1000, 125), (1060, 135), (1130, 160), (1195, 195), (1215, 235), (1200, 270), (1150, 295), (1128, 302), (1115, 380), (1090, 432), (1050, 470), (1005, 482), (962, 465), (936, 422), (926, 360), (925, 302), (900, 282)]. Asset `/_blob/ce49920972cbf5ed3db1a2b2a666baa6`.
- **upperN** (z 7, joint `nu`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (760, 1040) → (638.8, 380.8), b (770, 1570) → (647.2, 501.8), width scale 1.0, caps [((760, 1040), 75), ((770, 1570), 80)]. Ink (0.2, 0.2, 0.3). Polygon: [(690, 1000), (800, 990), (830, 1100), (850, 1400), (865, 1560), (830, 1632), (700, 1632), (678, 1560), (680, 1300), (685, 1100)]. Asset `/_blob/0992497f94a37f9c5dab00cb0551bf96`.
- **foreN** (z 8, joint `nf`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (770, 1570) → (647.2, 501.8), b (800, 2020) → (645.5, 614.3), width scale 1.0, caps [((770, 1570), 80)]. Ink (0.3, 0.3, 0.25). Polygon: [(700, 1560), (860, 1560), (850, 1700), (845, 1850), (855, 2010), (800, 2052), (745, 2010), (725, 1850), (705, 1700)]. Asset `/_blob/1d40445be7890ae8112689ea91b2c807`.
- **handN** (z 9, joint `nf`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (800, 2020) → (645.5, 614.3), b (870, 2320) → (650.5, 666.8), width scale 1.0, caps [((800, 2020), 55)]; border. Ink (0.3, 0.3, 0.25). Polygon: [(745, 1980), (860, 1980), (905, 2080), (925, 2200), (920, 2300), (900, 2332), (860, 2322), (800, 2280), (765, 2220), (750, 2100)]. Asset `/_blob/713be265a8719dbee9a7240c5cbe5888`.
- **fistN** (z 10, joint `nf`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (690, 565) → (645.5, 614.3), b (1200, 565) → (645.5, 668.9), width scale 1.0, caps [((690, 565), 130)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800), (1000, 850), (800, 770), (600, 750)]. Hidden at rest. Asset `/_blob/f0a06952fa855d9830bd8ad73700b932`.

### Moves

- **jab** (.7s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 24%, 42%,56%, 100%; root moves 0 0, 4px 0, -22px 0, 0 0
- **mouth** (1.6s, ease-in-out): keyframes 0%, 22%, 40%, 58%, 76%, 100%; root moves 0 0, -6px 0, 0 0
- **scatter** (1.8s, linear): keyframes 0%, 14%, 28%, 42%, 56%,80%, 100%; root moves 0 0, 40px 0, 140px 0, 260px 0, 560px 0, 560px 0, 0 0
- **gangup** (.8s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 24%, 42%,60%, 100%; root moves 0 0, 4px 0, -40px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 30px 0, 8px 0, 0 0
- shown during **jab**: fistN 14-80%; hidden: handN 14-80%
- shown during **gangup**: fistN 14-82%; hidden: handN 14-82%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- HALF: {'torso': 4, 'head': 4, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 14, 'nu': 6, 'nf': 16}
- HIT: {'torso': 18, 'head': 16, 'legF': -8, 'legN': 12, 'fu': -30, 'ff': -40, 'nu': -34, 'nf': -46}
- JABA: {'torso': 4, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 20, 'ff': 60, 'nu': -28, 'nf': 84}
- JABB: {'torso': -13, 'head': -5, 'legF': -10, 'legN': 14, 'fu': 8, 'ff': 70, 'nu': 84, 'nf': 8}
- MOUTH: {'torso': 7, 'head': 10, 'legF': 2, 'legN': -6, 'fu': 62, 'ff': 30, 'nu': -46, 'nf': -40}
- MOUTH2: {'torso': 3, 'head': 4, 'legF': 2, 'legN': -6, 'fu': 52, 'ff': 44, 'nu': -36, 'nf': -52}
- RUNA: {'torso': 14, 'head': 10, 'legF': 30, 'legN': -28, 'fu': 40, 'ff': 60, 'nu': -40, 'nf': 70}
- RUNB: {'torso': 14, 'head': 10, 'legF': -28, 'legN': 30, 'fu': -40, 'ff': 60, 'nu': 40, 'nf': 70}
- STAND: {'torso': -2, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 14, 'nu': 6, 'nf': 16}

## Member `boy2` (rig module `rig_boy2`; layer offset 0, 0; height scale 0.78; acts 0.22 s after the first)

### Joints (name, parent, pivot in board px)

- root (none) 440,930
- legF (root) 420,568.5
- legN (root) 460,568.5
- torso (root) 440,559.1
- fu (torso) 371.8,415.6
- ff (fu) 363.9,527.9
- head (torso) 440,387.5
- nu (torso) 494.6,415.6
- nf (nu) 502.4,527.9

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **legF** (z 0, joint `legF`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (420, 568.5), b (618, 2125) → (413.8, 868), width scale 0.72. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/e3df5bd2bd8eefbcaaf2b83210b0b000`.
- **legN** (z 1, joint `legN`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (460, 568.5), b (618, 2125) → (469.4, 868), width scale 0.78. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/855b81c8d7e3343c82183664f625a683`.
- **upperF** (z 2, joint `fu`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (760, 1040) → (371.8, 415.6), b (770, 1570) → (363.9, 527.9), width scale 1.0, caps [((760, 1040), 75), ((770, 1570), 80)]. Ink (0.2, 0.2, 0.3). Polygon: [(690, 1000), (800, 990), (830, 1100), (850, 1400), (865, 1560), (830, 1632), (700, 1632), (678, 1560), (680, 1300), (685, 1100)]. Asset `/_blob/3f7b409b4394d86627591079b8e66e31`.
- **foreF** (z 3, joint `ff`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (770, 1570) → (363.9, 527.9), b (800, 2020) → (360.8, 632.4), width scale 1.0, caps [((770, 1570), 80)]. Ink (0.3, 0.3, 0.25). Polygon: [(700, 1560), (860, 1560), (850, 1700), (845, 1850), (855, 2010), (800, 2052), (745, 2010), (725, 1850), (705, 1700)]. Asset `/_blob/4bd3a2725a4f390e9381a2b8bd65b347`.
- **handF** (z 4, joint `ff`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (800, 2020) → (360.8, 632.4), b (870, 2320) → (365.8, 679.2), width scale 1.0, caps [((800, 2020), 55)]; border. Ink (0.3, 0.3, 0.25). Polygon: [(745, 1980), (860, 1980), (905, 2080), (925, 2200), (920, 2300), (900, 2332), (860, 2322), (800, 2280), (765, 2220), (750, 2100)]. Asset `/_blob/bd939f56d13f592a73447c14e2ef73ef`.
- **torso** (z 5, joint `torso`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (1085, 880) → (440, 391.5), b (1085, 1800) → (440, 582.5), width scale 1.25. Ink (0.45, 0.25, 0.14). Polygon: [(980, 850), (1180, 860), (1260, 930), (1322, 1000), (1326, 1300), (1320, 1700), (1300, 1790), (1160, 1822), (1060, 1812), (840, 1772), (835, 1500), (825, 1200), (800, 1010), (870, 950)]. Asset `/_blob/c91ec9912097f315f599e0a26d030fbc`.
- **head** (z 6, joint `head`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (1090, 900) → (440, 387.5), b (1130, 395) → (443.9, 284.15), width scale 1.0; border, shade, blackout. Ink (0.5, 0.2, 0.15). Polygon: [(930, 620), (925, 520), (950, 460), (1010, 420), (1100, 395), (1180, 400), (1260, 430), (1300, 480), (1312, 560), (1300, 600), (1262, 610), (1262, 700), (1240, 800), (1190, 870), (1130, 892), (1060, 872), (1000, 810), (985, 730), (945, 720), (932, 660)]. Asset `/_blob/3ef90222ba7b786b701db6f130a2d409`.
- **upperN** (z 7, joint `nu`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (760, 1040) → (494.6, 415.6), b (770, 1570) → (502.4, 527.9), width scale 1.0, caps [((760, 1040), 75), ((770, 1570), 80)]. Ink (0.2, 0.2, 0.3). Polygon: [(690, 1000), (800, 990), (830, 1100), (850, 1400), (865, 1560), (830, 1632), (700, 1632), (678, 1560), (680, 1300), (685, 1100)]. Asset `/_blob/8374f0ffe5fb37cdc6ae4cbdf0c7b6b6`.
- **foreN** (z 8, joint `nf`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (770, 1570) → (502.4, 527.9), b (800, 2020) → (500.8, 632.4), width scale 1.0, caps [((770, 1570), 80)]. Ink (0.3, 0.3, 0.25). Polygon: [(700, 1560), (860, 1560), (850, 1700), (845, 1850), (855, 2010), (800, 2052), (745, 2010), (725, 1850), (705, 1700)]. Asset `/_blob/66e0ed0a346049b83062f7a0fa2589ac`.
- **handN** (z 9, joint `nf`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (800, 2020) → (500.8, 632.4), b (870, 2320) → (505.8, 681.15), width scale 1.0, caps [((800, 2020), 55)]; border. Ink (0.3, 0.3, 0.25). Polygon: [(745, 1980), (860, 1980), (905, 2080), (925, 2200), (920, 2300), (900, 2332), (860, 2322), (800, 2280), (765, 2220), (750, 2100)]. Asset `/_blob/93f0f98530b264b668673fe375ac5656`.
- **fistN** (z 10, joint `nf`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (690, 565) → (500.8, 632.4), b (1200, 565) → (500.8, 683.1), width scale 1.0, caps [((690, 565), 130)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800), (1000, 850), (800, 770), (600, 750)]. Hidden at rest. Asset `/_blob/bb1340e548313e3e4c58cbe1bfce8f7c`.

### Moves

- **jab** (.7s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 24%, 42%,56%, 100%; root moves 0 0, 4px 0, -22px 0, 0 0
- **mouth** (1.6s, ease-in-out): keyframes 0%, 22%, 40%, 58%, 76%, 100%; root moves 0 0, -6px 0, 0 0
- **scatter** (1.8s, linear): keyframes 0%, 14%, 28%, 42%, 56%,80%, 100%; root moves 0 0, 40px 0, 140px 0, 260px 0, 560px 0, 560px 0, 0 0
- **gangup** (.8s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 24%, 42%,60%, 100%; root moves 0 0, 4px 0, -40px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 30px 0, 8px 0, 0 0
- shown during **jab**: fistN 14-80%; hidden: handN 14-80%
- shown during **gangup**: fistN 14-82%; hidden: handN 14-82%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- HALF: {'torso': 4, 'head': 4, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 14, 'nu': 6, 'nf': 16}
- HIT: {'torso': 18, 'head': 16, 'legF': -8, 'legN': 12, 'fu': -30, 'ff': -40, 'nu': -34, 'nf': -46}
- JABA: {'torso': 4, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 20, 'ff': 60, 'nu': -28, 'nf': 84}
- JABB: {'torso': -13, 'head': -5, 'legF': -10, 'legN': 14, 'fu': 8, 'ff': 70, 'nu': 84, 'nf': 8}
- MOUTH: {'torso': 7, 'head': 10, 'legF': 2, 'legN': -6, 'fu': 62, 'ff': 30, 'nu': -46, 'nf': -40}
- MOUTH2: {'torso': 3, 'head': 4, 'legF': 2, 'legN': -6, 'fu': 52, 'ff': 44, 'nu': -36, 'nf': -52}
- RUNA: {'torso': 14, 'head': 10, 'legF': 30, 'legN': -28, 'fu': 40, 'ff': 60, 'nu': -40, 'nf': 70}
- RUNB: {'torso': 14, 'head': 10, 'legF': -28, 'legN': 30, 'fu': -40, 'ff': 60, 'nu': 40, 'nf': 70}
- STAND: {'torso': -2, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 14, 'nu': 6, 'nf': 16}

## Member `boy1` (rig module `rig_boy1`; layer offset 0, 4; height scale 0.82; acts 0.0 s after the first)

### Joints (name, parent, pivot in board px)

- root (none) 300,930
- legF (root) 280,553.1
- legN (root) 320,553.1
- torso (root) 300,543.3
- fu (torso) 228.2,392.4
- ff (fu) 220.1,510.5
- head (torso) 300,362.9
- nu (torso) 357.4,392.4
- nf (nu) 365.6,510.5

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **legF** (z 0, joint `legF`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (280, 553.1), b (618, 2125) → (273.4, 868), width scale 0.72. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/889470e23679823fc5d28b1e178f8867`.
- **legN** (z 1, joint `legN`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (320, 553.1), b (618, 2125) → (329.8, 868), width scale 0.78. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (712, 1740), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900), (520, 1740), (512, 1500)]. Asset `/_blob/196d460f0b98cf03a9c7246d731a02c6`.
- **upperF** (z 2, joint `fu`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (760, 1040) → (228.2, 392.4), b (770, 1570) → (220.1, 510.5), width scale 1.0, caps [((760, 1040), 75), ((770, 1570), 80)]. Ink (0.2, 0.2, 0.3). Polygon: [(690, 1000), (800, 990), (830, 1100), (850, 1400), (865, 1560), (830, 1632), (700, 1632), (678, 1560), (680, 1300), (685, 1100)]. Asset `/_blob/14ed112c279f9ea4dc2281651843c7f2`.
- **foreF** (z 3, joint `ff`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (770, 1570) → (220.1, 510.5), b (800, 2020) → (216.8, 620.4), width scale 1.0, caps [((770, 1570), 80)]. Ink (0.3, 0.3, 0.25). Polygon: [(700, 1560), (860, 1560), (850, 1700), (845, 1850), (855, 2010), (800, 2052), (745, 2010), (725, 1850), (705, 1700)]. Asset `/_blob/870d542c55208bbfae7abfba7d9b86c4`.
- **handF** (z 4, joint `ff`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (800, 2020) → (216.8, 620.4), b (870, 2320) → (221.8, 669.6), width scale 1.0, caps [((800, 2020), 55)]; border. Ink (0.3, 0.3, 0.25). Polygon: [(745, 1980), (860, 1980), (905, 2080), (925, 2200), (920, 2300), (900, 2332), (860, 2322), (800, 2280), (765, 2220), (750, 2100)]. Asset `/_blob/6d8052d0ee113b73bc79c137f69b49f4`.
- **torso** (z 5, joint `torso`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (1085, 880) → (300, 366.9), b (1085, 1800) → (300, 567.1), width scale 1.25. Ink (0.45, 0.25, 0.14). Polygon: [(980, 850), (1180, 860), (1260, 930), (1322, 1000), (1326, 1300), (1320, 1700), (1300, 1790), (1160, 1822), (1060, 1812), (840, 1772), (835, 1500), (825, 1200), (800, 1010), (870, 950)]. Asset `/_blob/3e24212f782126ebbbf85a9bb1dc9b0a`.
- **head** (z 6, joint `head`): Adobe Stock #391486657 (young man in a flat cap and tweed coat). a (1245, 515) → (300, 362.9), b (1262, 75) → (302.05, 256.3), width scale 1.0; border, shade. Ink (0.5, 0.2, 0.15). Polygon: [(1075, 240), (1090, 150), (1150, 90), (1250, 75), (1350, 95), (1440, 160), (1472, 262), (1420, 276), (1420, 330), (1400, 420), (1350, 490), (1260, 512), (1180, 470), (1130, 400), (1090, 380), (1080, 300)]. Asset `/_blob/17e655a07da711ff84e13e8e3db22b0a`.
- **upperN** (z 7, joint `nu`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (760, 1040) → (357.4, 392.4), b (770, 1570) → (365.6, 510.5), width scale 1.0, caps [((760, 1040), 75), ((770, 1570), 80)]. Ink (0.2, 0.2, 0.3). Polygon: [(690, 1000), (800, 990), (830, 1100), (850, 1400), (865, 1560), (830, 1632), (700, 1632), (678, 1560), (680, 1300), (685, 1100)]. Asset `/_blob/08ae74cc0c3634d10bffe03b27995b21`.
- **foreN** (z 8, joint `nf`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (770, 1570) → (365.6, 510.5), b (800, 2020) → (364, 620.4), width scale 1.0, caps [((770, 1570), 80)]. Ink (0.3, 0.3, 0.25). Polygon: [(700, 1560), (860, 1560), (850, 1700), (845, 1850), (855, 2010), (800, 2052), (745, 2010), (725, 1850), (705, 1700)]. Asset `/_blob/44a13a4b477e67669207a86f416e15c6`.
- **handN** (z 9, joint `nf`): Adobe Stock #222616364 (boy in a newsboy cap and waistcoat). a (800, 2020) → (364, 620.4), b (870, 2320) → (369, 671.65), width scale 1.0, caps [((800, 2020), 55)]; border. Ink (0.3, 0.3, 0.25). Polygon: [(745, 1980), (860, 1980), (905, 2080), (925, 2200), (920, 2300), (900, 2332), (860, 2322), (800, 2280), (765, 2220), (750, 2100)]. Asset `/_blob/19325662f996f7a689e290c205aedc4f`.
- **fistN** (z 10, joint `nf`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (690, 565) → (364, 620.4), b (1200, 565) → (364, 673.7), width scale 1.0, caps [((690, 565), 130)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800), (1000, 850), (800, 770), (600, 750)]. Hidden at rest. Asset `/_blob/fb9a6af9137c31af1aaf7b65fcbe87fb`.

### Moves

- **jab** (.7s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 24%, 42%,56%, 100%; root moves 0 0, 4px 0, -22px 0, 0 0
- **mouth** (1.6s, ease-in-out): keyframes 0%, 22%, 40%, 58%, 76%, 100%; root moves 0 0, -6px 0, 0 0
- **scatter** (1.8s, linear): keyframes 0%, 14%, 28%, 42%, 56%,80%, 100%; root moves 0 0, 40px 0, 140px 0, 260px 0, 560px 0, 560px 0, 0 0
- **gangup** (.8s, cubic-bezier(.2,.8,.2,1)): keyframes 0%, 24%, 42%,60%, 100%; root moves 0 0, 4px 0, -40px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 30px 0, 8px 0, 0 0
- shown during **jab**: fistN 14-80%; hidden: handN 14-80%
- shown during **gangup**: fistN 14-82%; hidden: handN 14-82%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- HALF: {'torso': 4, 'head': 4, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 14, 'nu': 6, 'nf': 16}
- HIT: {'torso': 18, 'head': 16, 'legF': -8, 'legN': 12, 'fu': -30, 'ff': -40, 'nu': -34, 'nf': -46}
- JABA: {'torso': 4, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 20, 'ff': 60, 'nu': -28, 'nf': 84}
- JABB: {'torso': -13, 'head': -5, 'legF': -10, 'legN': 14, 'fu': 8, 'ff': 70, 'nu': 84, 'nf': 8}
- MOUTH: {'torso': 7, 'head': 10, 'legF': 2, 'legN': -6, 'fu': 62, 'ff': 30, 'nu': -46, 'nf': -40}
- MOUTH2: {'torso': 3, 'head': 4, 'legF': 2, 'legN': -6, 'fu': 52, 'ff': 44, 'nu': -36, 'nf': -52}
- RUNA: {'torso': 14, 'head': 10, 'legF': 30, 'legN': -28, 'fu': 40, 'ff': 60, 'nu': -40, 'nf': 70}
- RUNB: {'torso': 14, 'head': 10, 'legF': -28, 'legN': 30, 'fu': -40, 'ff': 60, 'nu': 40, 'nf': 70}
- STAND: {'torso': -2, 'head': -2, 'legF': 2, 'legN': -3, 'fu': 6, 'ff': 14, 'nu': 6, 'nf': 16}

## Buttons on the board

JAB (`jab`), MOUTH OFF (`mouth`), SCATTER (`scatter`), GANG UP (`gangup`), TAKE A HIT (`hit`)
