# Crooked cop: rig and cut list

Street enemy. Heavy, in a belted greatcoat and a peaked cap, a shield on his chest, a nightstick in his near hand (cuffs swap in for it). Faces left. 13 joints plus a coat skirt hinged at the belt and mid-thigh.

- **Board:** "Crooked cop" (`project/Puppet-crooked-cop.dc.html`) on the Design canvas "Darkroom", in the Puppets row. Built December 7, 2026.
- **Finish:** handled paper (Look.md): flat posterized greys 9 / 42 / 104 / 172 with halftone dots only in the light patches; fibre grain and the odd faint crease; torn outer edges with a thin rim of light-grey fibres, clean scissor cuts at joints (`caps`, `clean`); a dark cut edge and a shadow that grows as a piece swings (CSS `--lift`); grey metal fasteners at every joint.
- **Board size:** 800 x 960 px.
- **Pipeline** (in the GD repo under `darkroom/puppets/opponents/`, with the files added for this group): `skel.py` (shared skeleton and parts bin), `cut.py <rig module>` (cut and print), `preview.py`, `build.py <board module>` (one puppet or a group on one board), `look.py` (local render). New options in `cut.py`: `blackout` (a brim's shadow printed as solid ink above a line, so no eye can show) and a third `shade` value (how dark the shadow goes).

Rig module `rig_cop`; layer offset 40, 0; height scale 1.0 (Kessler = 1).

### Joints (name, parent, pivot in board px)

- root (none) 436,930
- legF (root) 406,484
- shinF (legF) 402,692
- legN (root) 466,484
- shinN (legN) 472,692
- torso (root) 436,472
- fu (torso) 328,292
- ff (fu) 318,436
- fh (ff) 314,570
- head (torso) 436,252
- nu (torso) 522.4,292
- nf (nu) 532.4,436
- nh (nf) 530.4,570
- sU (torso) 436,472
- sL (sU) 436,576

### Pieces (back to front)

Photo points are in the source photo's own pixels (before any mirror or stretch); `a` and `b` map a photo point to a board point.

- **thighF** (z 0, joint `legF`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (406, 484), b (614, 1735) → (402, 692), width scale 1.05, caps [((614, 1735), 88)]. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (714, 1740), (690, 1790), (560, 1790), (525, 1740), (512, 1500)]. Asset `/_blob/369d47abc5d16592ba04f780ca7a9088`.
- **shinF** (z 1, joint `shinF`): Adobe Stock #175281819 (security guard in a black suit). a (614, 1735) → (402, 692), b (618, 2125) → (398, 868), width scale 1.0, caps [((614, 1735), 96)]. Ink (0.78, 0.13, 0.06). Polygon: [(515, 1680), (712, 1680), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900)]. Asset `/_blob/d3e46b8228171b5ff2f0871f9a85d2ee`.
- **thighN** (z 2, joint `legN`): Adobe Stock #175281819 (security guard in a black suit). a (640, 1330) → (466, 484), b (614, 1735) → (472, 692), width scale 1.1, caps [((614, 1735), 88)]. Ink (0.8, 0.12, 0.05). Polygon: [(500, 1290), (775, 1290), (772, 1400), (735, 1600), (714, 1740), (690, 1790), (560, 1790), (525, 1740), (512, 1500)]. Asset `/_blob/9f69f95cfebef8eb22b1132d1e5b07b0`.
- **shinN** (z 3, joint `shinN`): Adobe Stock #175281819 (security guard in a black suit). a (614, 1735) → (472, 692), b (618, 2125) → (478, 868), width scale 1.05, caps [((614, 1735), 96)]. Ink (0.78, 0.13, 0.06). Polygon: [(515, 1680), (712, 1680), (700, 1900), (692, 2090), (702, 2150), (696, 2230), (650, 2278), (560, 2288), (482, 2262), (472, 2210), (520, 2150), (542, 2090), (525, 1900)]. Asset `/_blob/61300b414a5c8be547b5ac7e7d95faf0`.
- **upperF** (z 4, joint `fu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (328, 292), b (1012, 965) → (318, 436), width scale 1.25, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/0976699061810c7fb06bf912eb2a1c56`.
- **foreF** (z 5, joint `ff`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (318, 436), b (1044, 1285) → (314, 570), width scale 1.2, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/cf2b8799761a205b67744988c02ab8fc`.
- **fistF** (z 6, joint `fh`): Adobe Stock #356050861 (fist bump; Kessler's parts bin). a (1690, 580) → (314, 570), b (1205, 580) → (314, 640), width scale 1.0, caps [((1690, 580), 110)]; flip, border. Ink (0.62, 0.2, 0.1). Polygon: [(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)]. Asset `/_blob/59336b2a22dfb51d39cfd876fdcad0d4`.
- **badge** (z 7, joint `fh`): Adobe Stock #427186458 (police shield). a (600, 250) → (310, 604), b (610, 610) → (308, 666), width scale 1.0; border. Ink (0.3, 0.25, 0.25). Polygon: [(372, 430), (400, 330), (455, 268), (560, 235), (690, 248), (800, 300), (848, 350), (815, 450), (770, 540), (700, 600), (640, 625), (560, 600), (470, 550), (400, 540)]. Hidden at rest. Asset `/_blob/44b5c5de657fa1a4d9169a9a061c9822`.
- **torso** (z 8, joint `torso`): Adobe Stock #1203325538 (four trench coats; AI-generated stock; Kessler's parts bin), white background knocked out. a (490, 60) → (436, 258), b (490, 490) → (436, 472), width scale 1.08. Ink (0.72, 0.15, 0.08). Polygon: [(375, 60), (420, 40), (545, 40), (600, 60), (640, 110), (700, 150), (706, 200), (690, 330), (672, 450), (662, 502), (328, 502), (318, 450), (300, 330), (280, 200), (285, 150), (340, 110)]. Asset `/_blob/a1d2656716cbac6c2bb3dc0d25bc3323`.
- **shield** (z 9, joint `torso`): Adobe Stock #427186458 (police shield). a (600, 250) → (480, 336), b (610, 610) → (481, 362), width scale 1.0; border. Ink (0.3, 0.25, 0.25). Polygon: [(372, 430), (400, 330), (455, 268), (560, 235), (690, 248), (800, 300), (848, 350), (815, 450), (770, 540), (700, 600), (640, 625), (560, 600), (470, 550), (400, 540)]. Asset `/_blob/b3b929f7f4a29107a13300fb31e40cb0`.
- **skirtL** (z 10, joint `sL`): Adobe Stock #1203325538 (four trench coats; AI-generated stock; Kessler's parts bin), white background knocked out. a (490, 690) → (436, 576), b (490, 915) → (436, 684), width scale 1.12; no key light. Ink (0.74, 0.14, 0.08). Polygon: [(292, 660), (700, 660), (706, 800), (708, 915), (500, 930), (290, 915), (288, 800)]. Asset `/_blob/80a40f195d26813a0295cb386116ad89`.
- **skirtU** (z 11, joint `sU`): Adobe Stock #1203325538 (four trench coats; AI-generated stock; Kessler's parts bin), white background knocked out. a (490, 480) → (436, 472), b (490, 690) → (436, 576), width scale 1.12; seam, no key light. Ink (0.74, 0.14, 0.08). Polygon: [(318, 468), (672, 468), (690, 600), (700, 702), (290, 702), (300, 600)]. Asset `/_blob/bb8a9e5b6451c9d80d98a00c3e8a63c8`.
- **head** (z 12, joint `head`): Adobe Stock #609677432 (officer in a peaked cap and leather coat). a (1960, 880) → (436, 252), b (1830, 25) → (412, 112), width scale 1.0; border, shade. Ink (0.48, 0.22, 0.16). Polygon: [(1480, 110), (1520, 50), (1700, 25), (1950, 30), (2120, 70), (2200, 130), (2180, 230), (2120, 300), (2130, 400), (2150, 480), (2130, 580), (2100, 640), (2100, 760), (2000, 860), (1900, 900), (1800, 882), (1720, 850), (1672, 800), (1662, 742), (1640, 690), (1630, 640), (1650, 560), (1640, 470), (1520, 440), (1500, 400), (1560, 330), (1540, 240)]. Asset `/_blob/0dddd572f6cdc7d8f46238f668624ff5`.
- **upperN** (z 13, joint `nu`): Adobe Stock #175281819 (security guard in a black suit). a (972, 650) → (522.4, 292), b (1012, 965) → (532.4, 436), width scale 1.3, caps [((972, 650), 62), ((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(925, 590), (1000, 598), (1046, 800), (1072, 960), (1042, 1012), (960, 1012), (940, 900), (922, 700)]. Asset `/_blob/70c6094d1bf9bf4c203a6d6eef7bac79`.
- **foreN** (z 14, joint `nf`): Adobe Stock #175281819 (security guard in a black suit). a (1012, 965) → (532.4, 436), b (1044, 1285) → (530.4, 570), width scale 1.25, caps [((1012, 965), 54)]. Ink (0.8, 0.12, 0.05). Polygon: [(955, 920), (1072, 920), (1084, 1100), (1088, 1292), (1000, 1302), (984, 1100)]. Asset `/_blob/bf7fbf412c7f5e1e156060529801a5c5`.
- **stick** (z 15, joint `nh`): Adobe Stock #251581650 (wooden staff). a (730, 130) → (538.4, 614), b (1290, 130) → (444.4, 688), width scale 2.4. Ink (0.55, 0.25, 0.12). Polygon: [(690, 90), (1310, 90), (1310, 175), (690, 175)]. Asset `/_blob/408a820fe9381af752e1b1e7509609ba`.
- **cuffs** (z 16, joint `nh`): Adobe Stock #281904157 (steel handcuffs). a (300, 380) → (490.4, 630), b (900, 380) → (550.4, 656), width scale 1.0. Ink (0.2, 0.25, 0.3). Polygon: [(70, 190), (1140, 190), (1140, 570), (70, 570)]. Hidden at rest. Asset `/_blob/e05798bc112f8275c10e9a87bbeb7267`.
- **fistN** (z 17, joint `nh`): Adobe Stock #274548635 (raised fist; Kessler's parts bin). a (1255, 1150) → (530.4, 570), b (1250, 430) → (530.4, 644), width scale 1.0, caps [((1255, 1150), 150)]; flip, border. Ink (0.5, 0.22, 0.16). Polygon: [(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950), (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)]. Asset `/_blob/05f92bbac72dd42456387c0ef6811f70`.

### Moves

- **stick** (1.1s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 32%, 48%,62%, 100%; root moves 0 0, 8px 0, -28px 0, 0 0
- **badge** (1.7s, ease-in-out): keyframes 0%, 28%,76%, 100%; root moves 0 0, -8px 0, 0 0
- **backup** (1.8s, ease-in-out): keyframes 0%, 24%, 40%, 56%, 72%, 100%; root moves 0 0, 8px 0, 0 0
- **cuffs** (1.4s, cubic-bezier(.3,.6,.3,1)): keyframes 0%, 30%,44%, 54%,76%, 100%; root moves 0 0, -28px 0, 0 0
- **hit** (.9s, cubic-bezier(.2,.7,.3,1)): keyframes 0%, 18%, 50%, 100%; root moves 0 0, 26px 0, 8px 0, 0 0
- shown during **badge**: badge 16-88%
- shown during **cuffs**: cuffs 10-92%; hidden: stick 10-92%

Poses (degrees from rest; positive turns clockwise, so a hanging arm swings forward to his front, the left):

- CALLA: {'torso': 8, 'head': 16, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 10, 'ff': 16, 'nu': -96, 'nf': -50, 'nh': -10, 'sU': -2.8}
- CALLB: {'torso': 8, 'head': 16, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 10, 'ff': 16, 'nu': -70, 'nf': -96, 'nh': -10, 'sU': -2.8}
- CRACK: {'torso': -12, 'head': -6, 'legF': -12, 'shinF': 6, 'legN': 20, 'shinN': -8, 'fu': -16, 'ff': -10, 'nu': 64, 'nf': 12, 'nh': -24, 'sL': -6, 'sU': 8.2}
- FLASH: {'torso': 6, 'head': 5, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 104, 'ff': 44, 'nu': -8, 'nf': 40, 'nh': 0, 'fh': -20, 'sU': -1.7}
- HALF: {'torso': 6, 'head': 4, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 4, 'ff': 8, 'nu': 6, 'nf': 18, 'nh': 0, 'sL': -4, 'sU': -1.7}
- HIT: {'torso': 15, 'head': 15, 'legF': -6, 'shinF': 6, 'legN': 10, 'shinN': 8, 'fu': -28, 'ff': -36, 'nu': -30, 'nf': -30, 'nh': 0, 'sL': 8, 'sU': -6.6}
- RAISE: {'torso': 9, 'head': 4, 'legF': -6, 'shinF': 4, 'legN': 6, 'shinN': 2, 'fu': 14, 'ff': 20, 'nu': 150, 'nf': 46, 'nh': 30, 'sU': -3.3}
- REACH: {'torso': -11, 'head': -5, 'legF': -10, 'shinF': 5, 'legN': 18, 'shinN': -7, 'fu': -10, 'ff': 8, 'nu': 82, 'nf': 8, 'nh': -10, 'sL': -5, 'sU': 7.7}
- SNAP: {'torso': -6, 'head': -5, 'legF': -10, 'shinF': 5, 'legN': 18, 'shinN': -7, 'fu': -10, 'ff': 8, 'nu': 66, 'nf': 44, 'nh': 26, 'sL': -5, 'sU': 5.0}
- STAND: {'torso': 3, 'head': -2, 'legF': 2, 'shinF': -1, 'legN': -3, 'shinN': 2, 'fu': 4, 'ff': 8, 'nu': 6, 'nf': 18, 'nh': 0}

## Buttons on the board

NIGHTSTICK (`stick`), FLASH THE BADGE (`badge`), CALL BACKUP (`backup`), CUFFS (`cuffs`), TAKE A HIT (`hit`)
