# Dock heavy: rig and cut list

Kessler's first street opponent. Flat cap, rolled sleeves, braces, big forearms. Faces left.

- **Board:** "Dock heavy" (`project/Puppet-dock-heavy.dc.html`) on the Design canvas "Darkroom", in the Puppets row under Kessler's board. Built December 6, 2026.
- **Finish:** handled paper (Concept v1, Look): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px; the puppet layer is shifted 56 px to the right, so his moves have room in front of him.
- **Pipeline:** `cut.py rig_<name>` (cut and print, handled paper), `preview.py`, `build_opp.py`. Same two-point fit as Kessler's kit; new options: `clahe` (local contrast before posterizing an old photo), `droop` (shoulders sag away from the neck before the cut), `inpaint` (paint something out of the photo), `glare` (lenses print as flat glare), `seam` (no edge along a hinge), `ink_poly` + `light: False` (two hinged halves print alike).

## Joints (name, parent, pivot in board px)

- root (none) 430,930
- legF (root) 402,520
- shinF (legF) 398,712
- legN (root) 456,520
- shinN (legN) 462,712
- torso (root) 428,505
- fu (torso) 320,326
- ff (fu) 308,470
- fh (ff) 304,608
- head (torso) 428,264
- nu (torso) 510,326
- nf (nu) 522,470
- nh (nf) 520,608

## Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **thighF** (z 0, joint `legF`): Adobe Stock #253014145 (walking man; Kessler's parts bin). a (958, 1010) → (402, 520), b (985, 1485) → (398, 712), width scale 1.0, caps [((985, 1485), 62)]; flip. Polygon: [(820, 980), (1095, 980), (1100, 1250), (1085, 1480), (1040, 1530), (930, 1530), (880, 1470), (860, 1300)]. Asset `/_blob/0766efcd1c2f1f14a1c4fad22929418c`.
- **shinF** (z 1, joint `shinF`): Adobe Stock #314905250 (work boots and jeans). a (1165, 60) → (398, 712), b (1236, 1389) → (394, 870), width scale 0.82. Polygon: [(905, 0), (1430, 0), (1440, 300), (1445, 600), (1430, 900), (1440, 1100), (1395, 1260), (1395, 1500), (1405, 1720), (1410, 1840), (1380, 1890), (1100, 1905), (750, 1910), (600, 1890), (585, 1830), (620, 1760), (760, 1690), (880, 1620), (1000, 1520), (1050, 1350), (1060, 1220), (1080, 1100), (1075, 900), (1040, 700), (990, 500), (940, 300)]. Asset `/_blob/8b3e71d3bbb0af03633f9c7fa8a8d473`.
- **thighN** (z 2, joint `legN`): Adobe Stock #815047120 (man with arms crossed; Kessler's parts bin). a (785, 1030) → (456, 520), b (790, 1565) → (462, 712), width scale 1.35, caps [((790, 1565), 64)]. Polygon: [(690, 1000), (880, 1000), (875, 1250), (860, 1560), (820, 1625), (730, 1625), (700, 1560), (690, 1300)]. Asset `/_blob/46b48220236330461ac360d48c242c60`.
- **shinN** (z 3, joint `shinN`): Adobe Stock #314905250 (work boots and jeans). a (1165, 60) → (462, 712), b (1236, 1389) → (468, 870), width scale 0.86. Polygon: [(905, 0), (1430, 0), (1440, 300), (1445, 600), (1430, 900), (1440, 1100), (1395, 1260), (1395, 1500), (1405, 1720), (1410, 1840), (1380, 1890), (1100, 1905), (750, 1910), (600, 1890), (585, 1830), (620, 1760), (760, 1690), (880, 1620), (1000, 1520), (1050, 1350), (1060, 1220), (1080, 1100), (1075, 900), (1040, 700), (990, 500), (940, 300)]. Asset `/_blob/3a72bfb885e531f104c06f44483e40ee`.
- **upperF** (z 4, joint `fu`): Adobe Stock #284721306 (suspenders over a white tee). a (110, 962) → (320, 326), b (82, 1690) → (308, 470), width scale 1.4, caps [((110, 962), 105), ((82, 1690), 74)]. Polygon: [(0, 905), (215, 905), (222, 1000), (215, 1340), (160, 1725), (20, 1735), (0, 1500)]. Asset `/_blob/3f0fdd568ee2255e71dcf1136162b2ec`.
- **foreF** (z 5, joint `ff`): Adobe Stock #454703316 (muscular blacksmith, open hand). a (640, 870) → (308, 470), b (390, 662) → (304, 608), width scale 0.74, caps [((640, 870), 64), ((390, 662), 52)]. Polygon: [(330, 640), (400, 615), (470, 690), (560, 745), (640, 760), (690, 800), (700, 880), (650, 945), (580, 935), (500, 880), (420, 800), (350, 720)]. Asset `/_blob/04e1f9fe81690700af35f9b04298a7e9`.
- **fistF** (z 6, joint `fh`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (1690, 580) → (304, 608), b (1205, 580) → (304, 674), width scale 1.0, caps [((1690, 580), 110)]; flip, border. Polygon: [(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)]. Asset `/_blob/0a0cea1c8c71bfda47e8b95a4a80a672`.
- **torso** (z 7, joint `torso`): Adobe Stock #284721306 (suspenders over a white tee). a (515, 760) → (428, 264), b (585, 1995) → (428, 514), width scale 1.3; flare, droop. Polygon: [(150, 905), (250, 845), (380, 780), (410, 700), (600, 692), (630, 765), (760, 805), (850, 850), (915, 905), (918, 1000), (905, 1270), (905, 1600), (885, 1800), (868, 1995), (720, 2020), (585, 2036), (450, 2020), (330, 1995), (300, 1800), (238, 1600), (208, 1330), (186, 1000)]. Asset `/_blob/cb192fdaf90434167399334a69caa4b6`.
- **head** (z 8, joint `head`): Adobe Stock #164677825 (1920s man in a flat cap). a (1008, 486) → (428, 264), b (1004, 128) → (432, 112), width scale 1.0; border, shade, clahe. Polygon: [(893, 235), (920, 180), (965, 140), (1000, 125), (1060, 135), (1130, 160), (1195, 195), (1215, 235), (1200, 270), (1150, 295), (1128, 302), (1115, 380), (1090, 432), (1050, 470), (1005, 482), (962, 465), (936, 422), (926, 360), (925, 302), (900, 282)]. Asset `/_blob/f112549360ad0717fc917051aa071918`.
- **upperN** (z 9, joint `nu`): Adobe Stock #284721306 (suspenders over a white tee). a (1000, 1000) → (510, 326), b (1055, 1722) → (522, 470), width scale 1.4, caps [((1000, 1000), 115), ((1055, 1722), 76)]. Polygon: [(880, 940), (1110, 940), (1126, 1150), (1136, 1500), (1130, 1752), (1000, 1752), (950, 1500), (902, 1250), (880, 1050)]. Asset `/_blob/0f8e3ae1d315c1d59e5aa3a87ca97c95`.
- **foreN** (z 10, joint `nf`): Adobe Stock #454703316 (muscular blacksmith, open hand). a (1745, 870) → (522, 470), b (1898, 622) → (520, 608), width scale 0.76, caps [((1745, 870), 78), ((1898, 622), 52)]. Polygon: [(1700, 760), (1760, 700), (1810, 640), (1850, 600), (1955, 630), (1940, 700), (1900, 790), (1860, 870), (1810, 940), (1730, 952), (1690, 860)]. Asset `/_blob/0ed9504fe19c793edde9eb61abbd37cf`.
- **fistN** (z 11, joint `nh`): Adobe Stock #274548635 (raised fist; Kessler's parts bin). a (1255, 1150) → (520, 608), b (1250, 430) → (520, 680), width scale 1.0, caps [((1255, 1150), 150)]; flip, border. Polygon: [(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950), (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)]. Asset `/_blob/714f525decdb4bf22083863eaebc912c`.
- **swingN** (z 12, joint `nh`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (690, 565) → (520, 608), b (1200, 565) → (520, 682), width scale 1.0, caps [((690, 565), 130)]; flip, border. Polygon: [(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800), (1000, 850), (800, 770), (600, 750)]. Asset `/_blob/d4f913e3cd698fd0cb5b06e0d0ee7d30`.
- **openN** (z 13, joint `nh`): Adobe Stock #454703316 (muscular blacksmith, open hand). a (1892, 632) → (520, 608), b (2128, 392) → (520, 712), width scale 1.0, caps [((1892, 632), 58)]; border. Polygon: [(1822, 655), (1830, 430), (1855, 400), (1900, 450), (1960, 420), (2060, 358), (2130, 352), (2172, 380), (2172, 462), (2120, 522), (2050, 572), (1980, 622), (1930, 662), (1870, 672)]. Asset `/_blob/d808b5b1b9e4e5c08e3346612781822e`.

## Moves

- **swing** (1.1s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 28%, 46%,62%, 100%; root moves 0 0, 8px 0, -26px 0, 0 0
- **grab** (1.4s, ease-in-out): keyframes 0%, 26%,40%, 58%,80%, 100%; root moves 0 0, -14px 0, 6px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 30px 0, 8px 0, 0 0

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- STAND: {'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 4, 'ff': 6, 'nu': 2, 'nf': 4, 'head': 0}
- WIND: {'legF': -6, 'shinF': 4, 'legN': 6, 'shinN': 2, 'fu': 14, 'ff': 20, 'nu': -48, 'nf': -38, 'head': 4, 'torso': 7, 'nh': -10}
- SWING: {'legF': -14, 'shinF': 8, 'legN': 22, 'shinN': -8, 'fu': -24, 'ff': -30, 'nu': 108, 'nf': 14, 'head': -6, 'torso': -14, 'nh': 8}
- REACH: {'legF': -8, 'shinF': 4, 'legN': 16, 'shinN': -6, 'fu': -8, 'ff': 0, 'nu': 74, 'nf': 8, 'head': -4, 'torso': -12, 'nh': -6}
- HAUL: {'legF': 6, 'shinF': 0, 'legN': 2, 'shinN': 4, 'fu': 10, 'ff': 18, 'nu': 34, 'nf': 70, 'head': 4, 'torso': 6, 'nh': 0}
- HIT: {'legF': -6, 'shinF': 6, 'legN': 10, 'shinN': 8, 'fu': -30, 'ff': -40, 'nu': -36, 'nf': -48, 'head': 16, 'torso': 16}
- HALF: {'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 4, 'ff': 6, 'nu': 2, 'nf': 4, 'head': 4, 'torso': 5}
