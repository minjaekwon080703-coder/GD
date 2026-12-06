# Felix Moreau: rig and cut list

The forger (holds the Means). Shirtsleeves, waistcoat, a white darkroom waist apron (the source photo's bib is hidden by crossed arms), round wire glasses that catch the light so his eyes never show. Faces left.

- **Board:** "Felix Moreau" (`project/Puppet-moreau.dc.html`) on the Design canvas "Darkroom", in the Puppets row under Kessler's board. Built December 6, 2026.
- **Finish:** handled paper (Concept v1, Look): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px; the puppet layer is shifted 56 px to the right, so his moves have room in front of him.
- **Pipeline:** `cut.py rig_<name>` (cut and print, handled paper), `preview.py`, `build_opp.py`. Same two-point fit as Kessler's kit; new options: `clahe` (local contrast before posterizing an old photo), `droop` (shoulders sag away from the neck before the cut), `inpaint` (paint something out of the photo), `glare` (lenses print as flat glare), `seam` (no edge along a hinge), `ink_poly` + `light: False` (two hinged halves print alike).

## Joints (name, parent, pivot in board px)

- root (none) 420,930
- legF (root) 398,470
- shinF (legF) 394,676
- legN (root) 444,470
- shinN (legN) 448,676
- torso (root) 420,470
- fu (torso) 312,309
- ff (fu) 306,440
- fh (ff) 302,575
- aU (torso) 420,405
- aL (aU) 420,625
- head (torso) 420,264
- gl (head) 407,185
- nu (torso) 528,322
- nf (nu) 534,452
- nh (nf) 530,587

## Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **thighF** (z 0, joint `legF`): Adobe Stock #253014145 (walking man; Kessler's parts bin). a (958, 1010) → (398, 470), b (985, 1485) → (394, 676), width scale 0.6, caps [((985, 1485), 62)]; flip. Polygon: [(820, 980), (1095, 980), (1100, 1250), (1085, 1480), (1040, 1530), (930, 1530), (880, 1470), (860, 1300)]. Asset `/_blob/ff820eb24d1763f0f55fbf4c9c773f24`.
- **shinF** (z 1, joint `shinF`): Adobe Stock #237138073 (leaning legs; Kessler's parts bin). a (975, 790) → (394, 676), b (930, 1260) → (392, 860), width scale 0.8, caps [((975, 790), 70)]; flip. Polygon: [(870, 760), (1110, 760), (1100, 1000), (1040, 1250), (1048, 1390), (1035, 1505), (782, 1505), (788, 1330), (838, 1250), (872, 1000)]. Asset `/_blob/99009c8c9d2dbe9e1020ae4406ae7a26`.
- **thighN** (z 2, joint `legN`): Adobe Stock #815047120 (man with arms crossed; Kessler's parts bin). a (785, 1030) → (444, 470), b (790, 1565) → (448, 676), width scale 0.9, caps [((790, 1565), 64)]. Polygon: [(690, 1000), (880, 1000), (875, 1250), (860, 1560), (820, 1625), (730, 1625), (700, 1560), (690, 1300)]. Asset `/_blob/e4f2e41e0c88fc733782fabce4214059`.
- **shinN** (z 3, joint `shinN`): Adobe Stock #815047120 (man with arms crossed; Kessler's parts bin). a (790, 1560) → (448, 676), b (850, 2040) → (452, 860), width scale 0.8, caps [((790, 1560), 64)]. Polygon: [(700, 1480), (890, 1480), (905, 1700), (912, 1950), (935, 2060), (935, 2200), (870, 2235), (690, 2235), (675, 2160), (760, 2060), (780, 1950), (745, 1700)]. Asset `/_blob/a4e505012670af75d5239a84e83b5c89`.
- **upperF** (z 4, joint `fu`): Adobe Stock #243141863 (man with glasses and a waistcoat). a (1000, 1125) → (312, 309), b (992, 1560) → (306, 440), width scale 0.78, caps [((1000, 1125), 92)]. Polygon: [(895, 1110), (975, 1040), (1085, 1060), (1092, 1300), (1085, 1571), (902, 1571), (892, 1300)]. Asset `/_blob/60ae19cfd10f4aea24549c96b2c0ae18`.
- **foreF** (z 5, joint `ff`): Adobe Stock #262758837 (man in a waistcoat on the phone, cigar). a (1352, 852) → (306, 440), b (1112, 604) → (302, 575), width scale 0.6, caps [((1352, 852), 62)]. Polygon: [(1062, 600), (1110, 560), (1200, 575), (1262, 600), (1332, 680), (1386, 780), (1386, 860), (1340, 896), (1270, 882), (1200, 822), (1130, 742), (1080, 682)]. Asset `/_blob/fefe631a31eedb57a03dfc16d8983008`.
- **cigarF** (z 6, joint `fh`): Adobe Stock #262758837 (man in a waistcoat on the phone, cigar). a (545, 990) → (302, 575), b (542, 748) → (300, 642), width scale 1.0, caps [((545, 990), 40)]; border. Polygon: [(470, 840), (490, 800), (518, 758), (540, 738), (572, 758), (582, 800), (612, 830), (618, 900), (602, 962), (572, 1004), (500, 1004), (470, 962), (464, 900)]. Asset `/_blob/0764e8f9e73ae5130bfb2f95750dc99d`.
- **torso** (z 7, joint `torso`): Adobe Stock #243141863 (man with glasses and a waistcoat). a (1530, 950) → (420, 264), b (1515, 1571) → (420, 428), width scale 0.79. Polygon: [(1110, 1010), (1250, 962), (1400, 930), (1520, 960), (1700, 960), (1850, 1000), (2020, 1080), (1962, 1250), (1946, 1571), (1085, 1571), (1080, 1300), (1070, 1100)]. Asset `/_blob/1bc1b506565c1eda0277cf3c2f32e8e1`.
- **apronL** (z 8, joint `aL`): Adobe Stock #224136108 (man in a white apron). a (800, 1290) → (420, 625), b (805, 1600) → (421, 826), width scale 0.5; ink_poly. Polygon: [(526, 1250), (1040, 1250), (1076, 1450), (1112, 1602), (497, 1606), (510, 1450)]. Asset `/_blob/1767eb79fa6fcc7fe7c78eb48a3fb058`.
- **apronU** (z 9, joint `aU`): Adobe Stock #224136108 (man in a white apron). a (790, 950) → (420, 405), b (800, 1290) → (420, 625), width scale 0.5; seam, ink_poly. Polygon: [(580, 945), (995, 945), (1012, 1100), (1042, 1318), (522, 1318), (545, 1100)]. Asset `/_blob/f69e383c4221f4429df2a089086cf230`.
- **head** (z 10, joint `head`): Adobe Stock #243141863 (man with glasses and a waistcoat). a (1555, 952) → (420, 264), b (1560, 222) → (418, 114), width scale 1.0; border, clahe, inpaint, no dots. Polygon: [(1330, 330), (1380, 250), (1470, 212), (1580, 218), (1700, 258), (1790, 330), (1812, 420), (1800, 520), (1822, 600), (1815, 700), (1780, 770), (1730, 782), (1690, 870), (1620, 928), (1560, 950), (1460, 922), (1400, 862), (1350, 762), (1320, 640), (1305, 520), (1310, 420)]. Asset `/_blob/8a47df5be32fc140b46df1410e78a7ac`.
- **glasses** (z 11, joint `gl`): Adobe Stock #289238439 (man pinching round wire glasses). a (1015, 495) → (386, 185), b (1288, 495) → (427, 185), width scale 1.0, caps [((1015, 495), 89), ((1288, 495), 91)]; glare. Polygon: [(1092, 438), (1208, 438), (1208, 472), (1092, 472)]. Asset `/_blob/39a2d03e92f6f57add4ea915e6d4a9a2`.
- **upperN** (z 12, joint `nu`): Adobe Stock #243141863 (man with glasses and a waistcoat). a (2052, 1182) → (528, 322), b (2076, 1560) → (534, 452), width scale 0.78, caps [((2052, 1182), 98)]. Polygon: [(1935, 1120), (2050, 1098), (2152, 1200), (2186, 1400), (2192, 1571), (1958, 1571), (1940, 1300)]. Asset `/_blob/a1524cf4eddbe8d2470d1d9d73923282`.
- **foreN** (z 13, joint `nf`): Adobe Stock #262758837 (man in a waistcoat on the phone, cigar). a (1352, 852) → (534, 452), b (1112, 604) → (530, 587), width scale 0.62, caps [((1352, 852), 62)]. Polygon: [(1062, 600), (1110, 560), (1200, 575), (1262, 600), (1332, 680), (1386, 780), (1386, 860), (1340, 896), (1270, 882), (1200, 822), (1130, 742), (1080, 682)]. Asset `/_blob/163312b4476f5cecba1c2f9df7e05054`.
- **pinchN** (z 14, joint `nh`): Adobe Stock #289238439 (man pinching round wire glasses). a (1555, 948) → (530, 587), b (1392, 494) → (528, 664), width scale 1.0, caps [((1555, 948), 70)]; border. Polygon: [(1370, 470), (1430, 450), (1520, 455), (1600, 470), (1660, 500), (1700, 560), (1720, 640), (1715, 760), (1680, 830), (1650, 880), (1640, 962), (1470, 972), (1420, 900), (1400, 800), (1395, 700), (1400, 600), (1380, 540)]. Asset `/_blob/3709cdff9244ed442e800de141a0f7fd`.

## Moves

- **lie** (1.8s, ease-in-out): keyframes 0%, 26%,72%, 100%; root moves 0 0, -10px 0, 0 0
- **stall** (2.2s, ease-in-out): keyframes 0%, 30%,74%, 100%
- **crack** (1.1s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 16%, 46%, 100%; root moves 0 0, 24px 0, 8px 0, 0 0

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- STAND: {'legF': 1, 'shinF': -1, 'legN': -2, 'shinN': 1, 'fu': 3, 'ff': 6, 'fh': 0, 'nu': 2, 'nf': 8, 'nh': 0, 'head': -2, 'aU': 0, 'aL': 0}
- LIE: {'legF': -4, 'shinF': -1, 'legN': 6, 'shinN': -2, 'fu': 34, 'ff': 72, 'fh': -10, 'nu': 6, 'nf': 14, 'nh': 0, 'head': -8, 'aU': 6, 'aL': 2, 'torso': -7}
- STALL: {'legF': 1, 'shinF': -1, 'legN': -2, 'shinN': 1, 'fu': 6, 'ff': 10, 'fh': 0, 'nu': 56, 'nf': 130, 'nh': 0, 'head': 6, 'aU': 0, 'aL': 0, 'torso': -2}
- CRACK: {'legF': -5, 'shinF': 6, 'legN': 9, 'shinN': 5, 'fu': -34, 'ff': 70, 'fh': 10, 'nu': 40, 'nf': 96, 'nh': 20, 'head': 14, 'aU': 9, 'aL': 12, 'torso': 12, 'gl': 14}
- CRACK2: {'legF': 1, 'shinF': -1, 'legN': -2, 'shinN': 1, 'fu': 3, 'ff': 6, 'fh': 0, 'nu': 20, 'nf': 50, 'nh': 0, 'head': 8, 'aU': 3, 'aL': 4, 'torso': 5, 'gl': -6}
