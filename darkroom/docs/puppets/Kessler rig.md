# Walt Kessler: puppet rig

The cut list and rig for **Walt Kessler**'s paper puppet, board **"Kessler, noir collage"** (`project/Kessler-mix.dc.html`) on the Design canvas "Darkroom" (https://claude.ai/artifact/GKh7s5t2bW89tGqSUWkji8). Built with the `darkroom-puppet` skill; written December 6, 2026. The look rules are in Concept v1.md (Look; Character art pipeline).

To rebuild him: make a character folder, put the source photos in `sources/cutouts/` (re-license the Stock numbers below; free assets cost nothing to license again), copy the rig.py and moves.py at the end of this doc, then run make_pieces, upload, build_board. To reuse a part for another character, copy its entry from rig.py (its fit points go to that character's joints).

## Sources

| Source file | Adobe Stock # | Pieces |
|---|---|---|
| AdobeStock_1203325538_trench-coats.jpg | 1203325538 | tailK2, tailK1, coat |
| AdobeStock_253014145_walking-man_cutout.png | 253014145 | thighB |
| AdobeStock_237138073_leaning-legs_cutout.png | 237138073 | shinB |
| AdobeStock_815047120_arms-crossed_cutout.png | 815047120 | thighF, shinF |
| AdobeStock_522054303_leather-coat_cutout.png | 522054303 | upperF |
| AdobeStock_546611543_pinstripe-pointing_cutout.png | 546611543 | foreF, pointF |
| AdobeStock_274548635_raised-fist_cutout.png | 274548635 | fistF |
| AdobeStock_356050861_fist-bump_cutout.png | 356050861 | jabF, fistB |
| AdobeStock_143525437_noir-figure_cutout.png | 143525437 | tailR2, tailR1, tailL2, tailL1 |
| Figma_Kessler_generated_cutout.png | (not Stock) | shirt, head |
| AdobeStock_491302742_fedora_cutout.png | 491302742 | hat |
| AdobeStock_536238946_back-view-suit_cutout.png | 536238946 | upperB |
| AdobeStock_496429896_black-long-sleeve_cutout.png | 496429896 | foreB |

The face, shirt and tie come from the generated Kessler photo (Figma file "Darkroom character tests", in the account's drafts). Every source file, as cut, is also in "Darkroom puppet kit.zip" (December 6, 2026, from the DarkRoom chat).

## Joints

| Joint | Parent | Pivot (board px) | Fastener |
|---|---|---|---|
| root | (none) | 300,930 | no |
| torsoBack | root | 300,440 | no |
| tK1 | torsoBack | 312,430 | yes |
| tK2 | tK1 | 312,610 | yes |
| legB | root | 276,455 | yes |
| shinB | legB | 270,680 | yes |
| legF | root | 326,455 | yes |
| shinF | legF | 334,680 | yes |
| torso | root | 300,440 | no |
| fu | torso | 434,262 | yes |
| ff | fu | 424,408 | yes |
| fh | ff | 418,541 | yes |
| tL1 | torso | 274,432 | yes |
| tL2 | tL1 | 272,606 | yes |
| tR1 | torso | 352,432 | yes |
| tR2 | tR1 | 355,606 | yes |
| head | torso | 300,238 | no |
| hat | head | 303,144 | no |
| bu | torso | 166,256 | yes |
| bf | bu | 178,404 | yes |
| bh | bf | 184,539 | yes |

Board 800 x 960 px. Draw order, back to front: tailK2, tailK1, thighB, shinB, thighF, shinF, upperF, foreF, fistF, pointF, jabF, tailR2, tailR1, tailL2, tailL1, shirt, coat, head, hat, upperB, foreB, fistB.

## Pieces (back to front)

| z | Piece | Joint | Source | Fit a: photo -> board | Fit b: photo -> board | Width | Mirror, stretch | Edge | Ink (black, dark, mid) | Placed (x, y, w, h) | Asset |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | tailK2 | tK2 | 1203325538 | 3500,770 -> 312,610 | 3500,950 -> 312,792 | 0.36 | - | cut edge | 0.7, 0.14, 0.1 | 201, 406, 222, 402 | 7068a7689d994b93f048d3127a96e58c |
| 1 | tailK1 | tK1 | 1203325538 | 3500,570 -> 312,430 | 3500,770 -> 312,610 | 0.36 | - | cut edge | 0.7, 0.14, 0.1 | 214, 419, 196, 212 | 1d0b29844f62bf15f9e5970c7be2c93f |
| 2 | thighB | legB | 253014145 | 950,1020 -> 276,455 | 985,1485 -> 270,680 | 0.44 | - | cut edge | 0.74, 0.14, 0.08 | 247, 429, 58, 283 | d31f1359cf6b22afa21cc2b90ae8ed20 |
| 3 | shinB | shinB | 237138073 | 975,790 -> 270,680 | 930,1260 -> 266,845 | 0.8 | - | cut edge | 0.72, 0.14, 0.09 | 227, 654, 83, 282 | 99ef76ddb307f56328a6b87639f34574 |
| 4 | thighF | legF | 815047120 | 770,1040 -> 326,455 | 790,1565 -> 334,680 | 0.62 | mirrored | cut edge | 0.7, 0.15, 0.1 | 296, 435, 63, 275 | 79d98f2f791cd50b8129b79c4716ecc9 |
| 5 | shinF | shinF | 815047120 | 790,1560 -> 334,680 | 850,2040 -> 340,860 | 0.75 | mirrored | cut edge | 0.68, 0.15, 0.1 | 305, 645, 90, 284 | 514a0f4ac98432775cda87147906c8aa |
| 6 | upperF | fu | 522054303 | 3360,610 -> 434,262 | 3730,650 -> 424,408 | 0.74 | - | cut edge | 0.64, 0.18, 0.12 | 388, 232, 97, 204 | aeaa5214ae2bf99769603182916c3056 |
| 7 | foreF | ff | 546611543 | 1610,1100 -> 424,408 | 790,820 -> 418,541 | 0.9 | - | cut edge | 0.62, 0.18, 0.12 | 397, 387, 52, 162 | 1a4d5477e118eb9c596fce16e1752042 |
| 8 | fistF | fh | 274548635 | 1255,1150 -> 418,541 | 1250,430 -> 419,610 | 1 | - | paper border | 0.5, 0.22, 0.16 | 387, 525, 63, 91 | 1c075c6f09c42122ec2d694dbac660c9 |
| 9 | pointF | fh | 546611543 | 690,790 -> 418,541 | 205,265 -> 419,616 | 1 | - | paper border | 0.55, 0.2, 0.15 | 395, 530, 47, 92 | d5c1b64a56c179b706ee624aa2aa1c64 |
| 10 | jabF | fh | 356050861 | 690,565 -> 418,541 | 1200,565 -> 418,607 | 1 | - | paper border | 0.5, 0.22, 0.16 | 380, 524, 66, 89 | 7116579fcfbb8b32449d253ab40fc8a7 |
| 11 | tailR2 | tR2 | 143525437 | 1058,2020 -> 355,606 | 1090,2358 -> 368,792 | 0.5 | - | paper border, clean edges [0, 4, 5] | 0.76, 0.13, 0.08 | 305, 518, 102, 284 | 72072e54b4a1c3aa52684b5a0c3f31e6 |
| 12 | tailR1 | tR1 | 143525437 | 1045,1700 -> 352,432 | 1058,2020 -> 355,606 | 0.5 | - | paper border, clean edges [0, 3, 4, 5] | 0.76, 0.13, 0.08 | 307, 419, 96, 206 | a54a8fee62007ba2dc4a2af7f862ef34 |
| 13 | tailL2 | tL2 | 143525437 | 658,2020 -> 272,606 | 640,2358 -> 262,792 | 0.5 | - | paper border, clean edges [0, 1, 2] | 0.78, 0.12, 0.07 | 180, 461, 172, 340 | 1539c6567b5137cea55d80d54fa3022e |
| 14 | tailL1 | tL1 | 143525437 | 660,1700 -> 274,432 | 658,2020 -> 272,606 | 0.5 | - | paper border, clean edges [0, 1, 2, 3] | 0.78, 0.12, 0.07 | 194, 419, 157, 206 | 51e3f78f38275423456a38b32709ef53 |
| 15 | shirt | torso | Figma_Kessler_generated_cutout.png | 390,480 -> 300,200 | 390,1000 -> 305,380 | 1.26 | - | cut edge | 0.32, 0.2, 0.28 | 246, 194, 122, 192 | d9137fd5dbbab451ea29dabb87b3932d |
| 16 | coat | torso | 1203325538 | 3510,60 -> 300,202 | 3510,580 -> 302,438 | 0.85 | stretched | cut edge | 0.56, 0.18, 0.15 | 150, 191, 296, 260 | 934697ecf77d6800af732427ef3ddaa0 |
| 17 | head | head | Figma_Kessler_generated_cutout.png | 450,490 -> 300,238 | 450,290 -> 300,154 | 1 | mirrored | paper border | 0.8, 0.1, 0.06 | 244, 121, 115, 136 | 57c52f92efbae9a05ff4b57f90c533b4 |
| 18 | hat | hat | 491302742 | 378,1100 -> 226,118 | 1908,1100 -> 380,166 | 1 | - | paper border | 0.44, 0.18, 0.22 | 224, 52, 164, 121 | f1f7c9a4c04a4854950b3f7fd0234cc2 |
| 19 | upperB | bu | 536238946 | 345,780 -> 166,256 | 150,1130 -> 178,404 | 0.86 | - | cut edge | 0.82, 0.11, 0.05 | 157, 219, 51, 213 | 1d169559bf3342400dc924cdf68c7d26 |
| 20 | foreB | bf | 496429896 | 1400,1060 -> 178,404 | 1530,1690 -> 184,539 | 1.08 | - | cut edge | 0.82, 0.11, 0.05 | 160, 389, 40, 159 | 2af4ae999f8315f9e184d0de693a329c |
| 21 | fistB | bh | 356050861 | 1690,580 -> 184,539 | 1205,580 -> 183,605 | 1 | - | paper border | 0.66, 0.18, 0.1 | 150, 517, 74, 98 | cca5e88c7283f73d582452efb0c871d9 |

## Poses (degrees from rest, clockwise positive)

- **STAND**: legB 3, shinB -1, legF -3, shinF 1, bf -2, head 5, ff 3
- **JAB**: torsoBack 11, torso 11, legB 24, shinB -4, legF -30, shinF 26, bu -24, bf -128, head 4, hat -10, fu -86, ff -2, tK1 46, tK2 30, tL1 20, tL2 22, tR1 26, tR2 24
- **LEAN**: torsoBack 15, torso 15, legB 14, shinB -2, legF -16, shinF 14, bu -8, bf -12, head 10, hat 6, fu -55, ff -38, fh -14, tK1 16, tK2 10, tL1 7, tL2 6, tR1 10, tR2 8
- **HIT**: torsoBack -16, torso -16, legB -4, shinB 4, legF 6, shinF 10, bu 30, bf -60, head -20, hat -40, fu -30, ff -55, fh -10, tK1 -22, tK2 -16, tL1 -14, tL2 -12, tR1 -20, tR2 -16
- **KEEP**: torsoBack 2, torso 2, legB 3, shinB -1, legF -3, shinF 1, bu -22, bf -92, bh -68, head 9, ff 3
- **MATCH**: torsoBack 3, torso 3, legB 3, shinB -1, legF -3, shinF 1, bf -2, head 8, fu -8, ff -134, fh -56
- **LEANON**: torsoBack 12, torso 12, legB 12, shinB -1, legF -14, shinF 12, bu -39, bf -78, bh 15, head 10, ff 3, tK1 8, tK2 6, tL1 4, tR1 5
- **YANK**: torsoBack 4, torso 4, legB 12, shinB -1, legF -14, shinF 12, bu -18, bf -104, bh 36, head 6, ff 3, tK1 8, tK2 6, tL1 4, tR1 5

## Moves on the board

| Button | Class | Length | Notes |
|---|---|---|---|
| JAB | jab | 0.75 s | hand swap: jabF 15-62% |
| LEAN IN | lean | 2 s | hand swap: pointF 18-82% |
| TAKE A HIT | hit | 0.9 s | - |
| KEEP COOL | keep | 2.4 s | - |
| MATCHBOOK | match | 1.9 s | hand swap: pointF 14-85% |
| DEJA VU | dejavu | - | replays the last move as a photo negative |
| LEAN ON HIM | leanon | 1.5 s | coloured cut edge |

## rig.py

```python
"""Kessler v5, the mix: the slim noir puppet (cigarette face, turned to his right), widened at the shoulders,
with hinged coat tails that overlap at rest so they read as one coat. Far arm behind the coat, near arm in front.
Artboard px (800 x 960); rest pose = standing, arms down."""

W, H = 800, 960

N = (300, 238)
BS, BE, BW = (166, 256), (178, 404), (184, 539)
FS, FE, FW = (434, 262), (424, 408), (418, 541)
WAIST = (300, 440)
FHIP, FK, FA = (326, 455), (334, 680), (340, 860)
BHIP, BK, BA = (276, 455), (270, 680), (266, 845)
SKL, SKR, SKB = (274, 432), (352, 432), (312, 430)
TL2, TR2, TK2 = (272, 606), (355, 606), (312, 610)  # the tails' mid hinges
ROOT = (300, 930)
HAT_C = (303, 144)

# the trench coat's top is stretched wider before the cut: most at the shoulders, a little at the belt
# knots (photo y, width scale): wide at the shoulder seam, tapering to a slightly narrower belt (a V)
COAT_FLARE = dict(c=3510, knots=[(42, 1.15), (120, 1.4), (175, 1.66), (250, 1.55), (400, 1.16), (590, 0.97)])

PIECES = {
    # back of the coat, behind the legs: the trench coat pick's skirt, cut in two at a hinge so it curls back
    "tailK1": dict(src="AdobeStock_1203325538_trench-coats.jpg", whitebg=True,
                   poly=[(3215, 560), (3790, 560), (3796, 700), (3798, 790), (3202, 790), (3204, 700)],
                   a=((3500, 570), SKB), b=((3500, 770), TK2), ws=0.36, ink=(0.7, 0.14, 0.1)),
    "tailK2": dict(src="AdobeStock_1203325538_trench-coats.jpg", whitebg=True,
                   poly=[(3202, 750), (3798, 750), (3800, 820), (3790, 945), (3500, 958), (3205, 946), (3200, 820)],
                   a=((3500, 770), TK2), b=((3500, 950), (SKB[0], 792)), ws=0.36, caps=[((3500, 770), 200)],
                   ink=(0.7, 0.14, 0.1)),
    # legs: thighs and shins from three different photos (noir puppet)
    "thighB": dict(src="AdobeStock_253014145_walking-man_cutout.png",
                   poly=[(820, 980), (1095, 980), (1100, 1250), (1085, 1480), (1040, 1530), (930, 1530), (880, 1470), (860, 1300)],
                   a=((950, 1020), BHIP), b=((985, 1485), BK), ws=0.44, caps=[((985, 1485), 62)], ink=(0.74, 0.14, 0.08)),
    "shinB": dict(src="AdobeStock_237138073_leaning-legs_cutout.png",
                  poly=[(870, 760), (1110, 760), (1100, 1000), (1040, 1250), (1048, 1390), (1035, 1505),
                        (782, 1505), (788, 1330), (838, 1250), (872, 1000)],
                  a=((975, 790), BK), b=((930, 1260), BA), ws=0.8, caps=[((975, 790), 70)], ink=(0.72, 0.14, 0.09)),
    "thighF": dict(src="AdobeStock_815047120_arms-crossed_cutout.png", flip=True,
                   poly=[(690, 1000), (880, 1000), (875, 1250), (860, 1560), (820, 1625), (730, 1625), (700, 1560), (690, 1300)],
                   a=((770, 1040), FHIP), b=((790, 1565), FK), ws=0.62, caps=[((790, 1565), 64)], ink=(0.7, 0.15, 0.1)),
    "shinF": dict(src="AdobeStock_815047120_arms-crossed_cutout.png", flip=True,
                  poly=[(700, 1480), (890, 1480), (905, 1700), (912, 1950), (935, 2060), (935, 2200),
                        (870, 2235), (690, 2235), (675, 2160), (760, 2060), (780, 1950), (745, 1700)],
                  a=((790, 1560), FK), b=((850, 2040), FA), ws=0.75, caps=[((790, 1560), 64)], ink=(0.68, 0.15, 0.1)),
    # the two front tails: left and right halves of one coat photo, each hinged at the waist and mid-thigh.
    # At rest they overlap at the front and cover the legs, so they read as one coat; when he moves they split.
    "tailL1": dict(src="AdobeStock_143525437_noir-figure_cutout.png",
                   poly=[(410, 1690), (905, 1690), (912, 1900), (916, 2040), (402, 2040), (404, 1900)],
                   a=((660, 1700), SKL), b=((658, 2020), TL2), ws=0.5, ink=(0.78, 0.12, 0.07), border=True,
                   clean_edges=[0, 1, 2, 3]),  # clean cuts at the belt, the coat's front edge (over the right tail)
                                               # and the mid-thigh hinge, so the coat reads as one piece at rest
    "tailL2": dict(src="AdobeStock_143525437_noir-figure_cutout.png",
                   poly=[(402, 1990), (916, 1990), (920, 2150), (935, 2358), (250, 2358), (300, 2150), (395, 2060)],
                   a=((658, 2020), TL2), b=((640, 2358), (262, 792)), ws=0.5, caps=[((658, 2020), 258)],
                   ink=(0.78, 0.12, 0.07), border=True, clean_edges=[0, 1, 2]),  # top under the upper tail, front edge
    "tailR1": dict(src="AdobeStock_143525437_noir-figure_cutout.png",
                   poly=[(905, 1690), (1185, 1690), (1190, 1900), (1205, 2040), (916, 2040), (912, 1900)],
                   a=((1045, 1700), SKR), b=((1058, 2020), TR2), ws=0.5, ink=(0.76, 0.13, 0.08), border=True,
                   clean_edges=[0, 3, 4, 5]),  # belt, hinge, and the front edge that tucks under the left tail
    "tailR2": dict(src="AdobeStock_143525437_noir-figure_cutout.png",
                   poly=[(916, 1990), (1200, 1990), (1240, 2050), (1300, 2358), (935, 2358), (920, 2150)],
                   a=((1058, 2020), TR2), b=((1090, 2358), (368, 792)), ws=0.5, caps=[((1058, 2020), 148)],
                   ink=(0.76, 0.13, 0.08), border=True, clean_edges=[0, 4, 5]),
    # shirt and tie under the coat (noir puppet), a little wider to fill the wider collar
    "shirt": dict(src="Figma_Kessler_generated_cutout.png",
                  poly=[(285, 470), (480, 470), (540, 560), (520, 800), (440, 1010), (320, 1010), (290, 800), (260, 560)],
                  a=((390, 480), (300, 200)), b=((390, 1000), (305, 380)), ws=1.26, ink=(0.32, 0.2, 0.28)),
    # upper coat, collar to belt, from the trench coat pick, widened at the shoulders
    "coat": dict(src="AdobeStock_1203325538_trench-coats.jpg", whitebg=True, flare=COAT_FLARE,
                 poly=[(3400, 50), (3425, 42), (3610, 42), (3640, 100), (3660, 140), (3700, 150), (3740, 175),
                       (3745, 210), (3725, 330), (3700, 450), (3690, 520), (3700, 590), (3600, 600), (3500, 596), (3380, 602),
                       (3300, 590), (3310, 520), (3300, 450), (3285, 330), (3270, 210), (3280, 170), (3330, 140), (3370, 100)],
                 hole=[(3458, 62), (3552, 62), (3566, 130), (3510, 300), (3448, 130)],
                 a=((3510, 60), (300, 202)), b=((3510, 580), (302, 438)), ws=0.85, ink=(0.56, 0.18, 0.15)),
    # near arm (viewer's left): in front of everything
    "upperB": dict(src="AdobeStock_536238946_back-view-suit_cutout.png",
                   poly=[(330, 700), (420, 715), (410, 850), (360, 980), (280, 1090), (210, 1170), (130, 1200),
                         (80, 1150), (100, 1050), (170, 930), (250, 800)],
                   a=((345, 780), BS), b=((150, 1130), BE), ws=0.86, caps=[((345, 780), 80), ((150, 1130), 70)],
                   ink=(0.82, 0.11, 0.05)),
    "foreB": dict(src="AdobeStock_496429896_black-long-sleeve_cutout.png",
                  poly=[(1345, 1000), (1455, 990), (1525, 1330), (1590, 1660), (1555, 1722), (1485, 1722),
                        (1430, 1520), (1355, 1240)],
                  a=((1400, 1060), BE), b=((1530, 1690), BW), ws=1.08, caps=[((1400, 1060), 60)], ink=(0.82, 0.11, 0.05)),
    "fistB": dict(src="AdobeStock_356050861_fist-bump_cutout.png",
                  poly=[(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780),
                        (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)],
                  a=((1690, 580), BW), b=((1205, 580), (BW[0] - 1, BW[1] + 66)), caps=[((1690, 580), 110)],
                  ink=(0.66, 0.18, 0.1), border=True),
    # the face he likes: the cigarette face, mirrored so he looks to his right; brim shadow over the eyes
    "head": dict(src="Figma_Kessler_generated_cutout.png", flip=True, shade=True,
                 poly=[(318, 322), (400, 286), (500, 242), (548, 222), (568, 250), (566, 300), (550, 368),
                       (528, 420), (500, 458), (480, 476), (500, 500), (470, 520), (420, 520), (390, 500),
                       (372, 455), (352, 476), (332, 470), (331, 455), (352, 425), (344, 400), (330, 362), (318, 336)],
                 a=((450, 490), N), b=((450, 290), (300, 154)), ink=(0.8, 0.1, 0.06), border=True, dots=False),
    "hat": dict(src="AdobeStock_491302742_fedora_cutout.png",
                poly=[(370, 760), (740, 700), (760, 330), (1660, 330), (1680, 700), (1915, 760), (1915, 1270), (370, 1270)],
                a=((378, 1100), (226, 118)), b=((1908, 1100), (380, 166)), ink=(0.44, 0.18, 0.22), border=True),
    # far arm (viewer's right): behind the coat and chest
    "upperF": dict(src="AdobeStock_522054303_leather-coat_cutout.png",
                   poly=[(3310, 470), (3430, 440), (3540, 450), (3640, 500), (3730, 560), (3790, 640), (3770, 710),
                         (3690, 730), (3560, 720), (3440, 740), (3320, 760), (3290, 640)],
                   a=((3360, 610), FS), b=((3730, 650), FE), ws=0.74, caps=[((3360, 610), 72), ((3730, 650), 72)],
                   ink=(0.64, 0.18, 0.12)),
    "foreF": dict(src="AdobeStock_546611543_pinstripe-pointing_cutout.png",
                  poly=[(800, 690), (870, 695), (1190, 820), (1520, 950), (1660, 960), (1720, 1100), (1660, 1260),
                        (1520, 1245), (1190, 1100), (735, 960), (745, 820)],
                  a=((1610, 1100), FE), b=((790, 820), FW), ws=0.9, caps=[((1610, 1100), 130)], ink=(0.62, 0.18, 0.12)),
    "fistF": dict(src="AdobeStock_274548635_raised-fist_cutout.png",
                  poly=[(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950),
                        (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)],
                  a=((1255, 1150), FW), b=((1250, 430), (FW[0] + 1, FW[1] + 69)), caps=[((1255, 1150), 150)],
                  ink=(0.5, 0.22, 0.16), border=True),
    "pointF": dict(src="AdobeStock_546611543_pinstripe-pointing_cutout.png",
                   poly=[(190, 235), (270, 245), (450, 340), (610, 420), (690, 540), (730, 700), (700, 880),
                         (600, 890), (430, 770), (330, 650), (320, 450), (380, 420), (200, 300)],
                   a=((690, 790), FW), b=((205, 265), (FW[0] + 1, FW[1] + 75)), caps=[((690, 790), 100)],
                   ink=(0.55, 0.2, 0.15), border=True),
    "jabF": dict(src="AdobeStock_356050861_fist-bump_cutout.png",
                 poly=[(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800),
                       (1000, 850), (800, 770), (600, 750)],
                 a=((690, 565), FW), b=((1200, 565), (FW[0], FW[1] + 66)), caps=[((690, 565), 130)],
                 ink=(0.5, 0.22, 0.16), border=True),
}

# lower tail pieces sit under their upper pieces, so the round hinge ends stay hidden at rest
ORDER = ["tailK2", "tailK1", "thighB", "shinB", "thighF", "shinF", "upperF", "foreF", "fistF", "pointF", "jabF",
         "tailR2", "tailR1", "tailL2", "tailL1", "shirt", "coat", "head", "hat", "upperB", "foreB", "fistB"]

GROUPS = {
    "root": (None, ROOT),
    "torsoBack": ("root", WAIST), "tK1": ("torsoBack", SKB), "tK2": ("tK1", TK2),
    "legB": ("root", BHIP), "shinB": ("legB", BK),
    "legF": ("root", FHIP), "shinF": ("legF", FK),
    "torso": ("root", WAIST),
    "fu": ("torso", FS), "ff": ("fu", FE), "fh": ("ff", FW),
    "tL1": ("torso", SKL), "tL2": ("tL1", TL2), "tR1": ("torso", SKR), "tR2": ("tR1", TR2),
    "head": ("torso", N), "hat": ("head", HAT_C),
    "bu": ("torso", BS), "bf": ("bu", BE), "bh": ("bf", BW),
}
PIECE_GROUP = {"tailK1": "tK1", "tailK2": "tK2", "tailL1": "tL1", "tailL2": "tL2", "tailR1": "tR1", "tailR2": "tR2", "thighB": "legB", "shinB": "shinB", "thighF": "legF", "shinF": "shinF",
               "shirt": "torso", "coat": "torso",
               "upperB": "bu", "foreB": "bf", "fistB": "bh", "head": "head", "hat": "hat",
               "upperF": "fu", "foreF": "ff", "fistF": "fh", "pointF": "fh", "jabF": "fh"}
SKEWED = ()
TAILS = ("tK1", "tK2", "tL1", "tL2", "tR1", "tR2")

# rotate in degrees (clockwise positive, like CSS); positive swings a tail back (he faces right)
STAND = {"root": 0, "torsoBack": 0, "torso": 0, "legB": 3, "shinB": -1, "legF": -3, "shinF": 1,
         "bu": 0, "bf": -2, "bh": 0, "head": 5, "hat": 0, "fu": 0, "ff": 3, "fh": 0,
         "tK1": 0, "tK2": 0, "tL1": 0, "tL2": 0, "tR1": 0, "tR2": 0}
JAB = {**STAND, "torsoBack": 11, "torso": 11, "legB": 24, "shinB": -4, "legF": -30, "shinF": 26,
       "fu": -86, "ff": -2, "fh": 0, "bu": -24, "bf": -128, "head": 4, "hat": -10,
       "tK1": 46, "tK2": 30, "tL1": 20, "tL2": 22, "tR1": 26, "tR2": 24}
LEAN = {**STAND, "torsoBack": 15, "torso": 15, "legB": 14, "shinB": -2, "legF": -16, "shinF": 14,
        "fu": -55, "ff": -38, "fh": -14, "bu": -8, "bf": -12, "head": 10, "hat": 6,
        "tK1": 16, "tK2": 10, "tL1": 7, "tL2": 6, "tR1": 10, "tR2": 8}
HIT = {**STAND, "torsoBack": -16, "torso": -16, "legB": -4, "shinB": 4, "legF": 6, "shinF": 10,
       "fu": -30, "ff": -55, "fh": -10, "bu": 30, "bf": -60, "head": -20, "hat": -40,
       "tK1": -22, "tK2": -16, "tL1": -14, "tL2": -12, "tR1": -20, "tR2": -16}

# starting-deck card moves (arm angles found with solve_pose.py)
# Keep cool: the near hand brings the lighter up to the cigarette
KEEP = {**STAND, "torsoBack": 2, "torso": 2, "head": 9, "bu": -22, "bf": -92, "bh": -68}
# Matchbook: the far hand comes up in front of his chest, the matchbook on his fingertips
MATCH = {**STAND, "torsoBack": 3, "torso": 3, "head": 8, "fu": -8, "ff": -134, "fh": -56}
# Lean on him: he leans in and grabs a collar with the near hand, then yanks it toward him
LEANON = {**STAND, "torsoBack": 12, "torso": 12, "head": 10, "legB": 12, "legF": -14, "shinF": 12,
          "bu": -39, "bf": -78, "bh": 15, "tK1": 8, "tK2": 6, "tL1": 4, "tR1": 5}
YANK = {**LEANON, "torsoBack": 4, "torso": 4, "bu": -18, "bf": -104, "bh": 36, "head": 6}
CIG_TIP = (350.0, 224.6)                    # cigarette tip, in the head's rest frame
LIGHTER = (BW[0], BW[1] + 72)               # lighter body centre, in the near hand's rest frame
FLAME = (BW[0], BW[1] + 92)                 # flame centre
MATCHBOOK = (FW[0] + 1, FW[1] + 66)         # matchbook centre, on the pointing fingers

# --- board extras (darkroom-puppet skill)
NO_BRADS = ("torso", "torsoBack", "head", "hat")   # no fastener on his face, and the hat flies off
SHADOW = {"hat": (7, 5, 0.9)}                       # (offset y, blur, opacity) of a piece's resting shadow
SCRAPS_AT = (318, 196)                              # where the red damage scraps burst from (his face)
PREVIEW_HANDS = {"JAB": "jabF", "LEAN": "pointF", "MATCH": "pointF"}   # which hand preview.py shows per pose
```

## moves.py

```python
"""Walt Kessler's board: "Kessler: noir collage" on the Darkroom canvas. Idle, the test moves (Jab, Lean in,
Take a hit) and his starting-deck moves (Keep cool, Matchbook, Deja vu, Lean on him)."""

import rig as R
from collage_helpers import blob
from movekit import Move, two, via, swing, bob

BOARD = "Kessler-mix.dc.html"
TITLE = "Kessler, noir collage"
NAME = "Walt Kessler"            # 28 Days Later: letters, digits and spaces only
TAG = "[PRIVATE EYE]"            # Top Secret
SHIFT = 12                       # px from the board's left edge
SCRAPS_ON = "hit"                # the move that bursts the red damage scraps
HANDS = {"fh": ["fistF", "pointF", "jabF"]}   # the far hand: rest fist first, the swaps after
G = R.STAND

IDLE = {
    "root": ([("0%,100%", 0, "0 0"), ("50%", 0, "0 2px")], "3.6s", "0s"),
    "torso": (bob("torso", 1), "3.6s", "0s"),
    "torsoBack": (bob("torsoBack", 1), "3.6s", "0s"),
    "head": (bob("head", 2), "5s", "0s"),
    "fu": (bob("fu", 2), "3.6s", "-.4s"),
    "bu": (bob("bu", -2), "3.6s", "-.9s"),
    # a little breeze in the coat tails
    "tK1": (bob("tK1", 1.5), "2.8s", "0s"),
    "tK2": (bob("tK2", 2.5), "2.8s", "-.4s"),
    "tL2": (bob("tL2", 1), "3.1s", "-.9s"),
    "tR2": (bob("tR2", 1.5), "2.9s", "-1.3s"),
}

J, L, X = R.JAB, R.LEAN, R.HIT
K, MB, LO, YK = R.KEEP, R.MATCH, R.LEANON, R.YANK

jab = {"root": [("0%", 0, "0 0"), ("22%,55%", 0, "20px 0"), ("100%", 0, "0 0")],
       **{n: two(n, J, "22%") for n in ("torso", "torsoBack", "legB", "shinB", "legF", "shinF")},
       **{n: two(n, J, "22%", "50%") for n in ("fu", "ff", "fh")},
       **{n: two(n, J) for n in ("bu", "bf")},
       "head": two("head", J, "25%", "25%"),
       "hat": [("0%", 0, "0 0"), ("20%", -10, "0 -6px"), ("45%", 6, "0 0"), ("70%", -2, "0 0"), ("100%", 0, "0 0")],
       "tK1": swing("tK1", J, "15%", "40%", "80%"), "tK2": swing("tK2", J, "20%", "46%", "84%"),
       "tL1": swing("tL1", J, "18%", "42%", "82%"), "tL2": swing("tL2", J, "22%", "48%", "86%"),
       "tR1": swing("tR1", J, "18%", "44%", "84%"), "tR2": swing("tR2", J, "22%", "50%", "88%")}
lean = {"root": [("0%", 0, "0 0"), ("25%,75%", 0, "10px 0"), ("100%", 0, "0 0")],
        **{n: two(n, L, "25%", "75%") for n in ("torso", "torsoBack", "legB", "shinB", "legF", "shinF", "fu", "ff", "fh",
                                                "bu", "bf", "head", "hat", "tK1", "tK2", "tL1", "tL2", "tR1", "tR2")}}
hit = {"root": [("0%", 0, "0 0"), ("18%", 0, "-30px 0"), ("50%", 0, "-8px 0"), ("100%", 0, "0 0")],
       "torso": [("0%", 0, None), ("18%", X["torso"], None), ("50%", 5, None), ("100%", 0, None)],
       "torsoBack": [("0%", 0, None), ("18%", X["torsoBack"], None), ("50%", 5, None), ("100%", 0, None)],
       "head": [("0%", G["head"], None), ("15%", X["head"], None), ("45%", 8, None), ("100%", G["head"], None)],
       "hat": [("0%", 0, "0 0"), ("30%", -40, "-30px -80px"), ("65%", 10, "0 -10px"), ("85%,100%", 0, "0 0")],
       **{n: [("0%", G[n], None), ("18%", X[n], None), ("100%", G[n], None)]
          for n in ("fu", "ff", "bu", "bf", "legB", "shinB", "legF", "shinF")},
       "tK1": swing("tK1", X, "16%", "32%", "66%"), "tK2": swing("tK2", X, "20%", "38%", "72%"),
       "tL1": swing("tL1", X, "18%", "34%", "68%"), "tL2": swing("tL2", X, "22%", "40%", "74%"),
       "tR1": swing("tR1", X, "18%", "36%", "70%"), "tR2": swing("tR2", X, "22%", "42%", "76%")}
keep = {**{n: two(n, K, "22%", "70%") for n in ("torso", "torsoBack", "bu", "bf", "bh")},
        "head": [("0%", G["head"], None), ("24%,64%", K["head"], None), ("100%", G["head"], None)]}
match = {**{n: two(n, MB, "24%", "78%") for n in ("torso", "torsoBack", "fu", "ff", "fh")},
         "head": [("0%", G["head"], None), ("26%,76%", MB["head"], None), ("100%", G["head"], None)]}
leanon = {n: via(n, ("28%,40%", LO), ("58%,78%", YK))
          for n in ("torso", "torsoBack", "head", "legB", "legF", "shinF", "bu", "bf", "bh", "tK1", "tK2", "tL1", "tR1")}
leanon["root"] = [("0%", 0, "0 0"), ("28%,40%", 0, "10px 0"), ("58%,78%", 0, "4px 0"), ("100%", 0, "0 0")]

MOVES = [
    Move("jab", "JAB", 0.75, "cubic-bezier(.2,.8,.2,1)", jab, swap={"jabF": (15, 62)}),
    Move("lean", "LEAN IN", 2, "ease-in-out", lean, swap={"pointF": (18, 82)}),
    Move("hit", "TAKE A HIT", 0.9, "cubic-bezier(.2,.7,.3,1)", hit),
    Move("keep", "KEEP COOL", 2.4, "ease-in-out", keep, gap=True),
    Move("match", "MATCHBOOK", 1.9, "ease-in-out", match, swap={"pointF": (14, 85)}),
    Move("dejavu", "DEJA VU", 0, "linear", None, replay=True),
    Move("leanon", "LEAN ON HIM", 1.5, "cubic-bezier(.3,.6,.3,1)", leanon, edge=dict(color="#b3201a", at=("22%", "82%"))),
]


# ---- props: positions are in the rest frame of the joint they ride on
def prop(cls, c, w, h, extra=""):
    return (f'<div class="prop {cls}" style="left: {c[0] - w / 2:.1f}px; top: {c[1] - h / 2:.1f}px; '
            f'width: {w}px; height: {h}px{extra}"></div>')


LIGHTER = prop("lighter", R.LIGHTER, 12, 22)
FLAME = prop("flame", R.FLAME, 12, 20)
MATCHBOOK = (f'<div class="prop mb" style="left: {R.MATCHBOOK[0] - 9:.1f}px; top: {R.MATCHBOOK[1] - 13:.1f}px; width: 18px; height: 26px">'
             '<div class="mb-i"><div class="mb-strip"></div><div class="mb-mark">M</div></div></div>')
# Keep cool: three puffs once the cigarette is lit
SMOKE = "".join(
    prop("smoke", R.CIG_TIP, w, round(w * 0.8),
         f"; --dx: {dx}px; --dy: {dy}px; animation-delay: {dl}s; clip-path: {blob(950 + k, n=10, jit=0.35)}")
    for k, (w, dx, dy, dl) in enumerate(((18, -16, -70, 0), (24, -34, -96, 0.18), (16, -8, -58, 0.34))))
# idle: a wisp of grey tissue paper, three scraps rising from the tip one after another, drifting forward past
# the brim into the light so they read (grey on the grey brim gets lost)
WISPS = "".join(
    f'<div class="wisp w{k}" style="left: {R.CIG_TIP[0] - w / 2 + 4:.1f}px; top: {R.CIG_TIP[1] - w * 0.5:.1f}px; '
    f'width: {w}px; height: {round(w * 0.56)}px; --dx: {dx}px; --dy: {dy}px; --r: {r}deg; --sx: {sx}px; --sy: {sy}px">'
    f'<div class="wisp-i" style="clip-path: {blob(970 + k, n=13, jit=0.42)}"></div></div>'
    for k, (w, dx, dy, r, sx, sy) in enumerate(((26, 22, -92, -38, 70, -52), (32, 40, -112, 46, -60, -78),
                                                 (22, 10, -80, -64, 36, 52))))

PROPS = {
    "fh": [(MATCHBOOK, None)],
    "head": [(SMOKE, "head"), (WISPS, None)],   # puffs under the hat, the idle wisp in front of the brim
    "bh": [(LIGHTER + FLAME, None)],
}

CSS = """
.lighter{border:1.5px solid #b9b9b9;border-radius:2px;background:radial-gradient(circle, rgba(16,16,16,0.55) 0.8px, rgba(0,0,0,0) 1.15px) 0 0/3px 3px, #7c7c7c;box-shadow:inset 0 -7px 0 -5px #2e2e2e, 0 2px 2px rgba(0,0,0,0.6)}
.flame{background:#bdbdbd;transform-origin:50% 0;clip-path:polygon(50% 100%, 74% 62%, 88% 36%, 80% 12%, 50% 0%, 20% 12%, 12% 36%, 26% 62%)}
.keep .lighter{animation:keep-lighter 2.4s linear 1}
.keep .flame{animation:keep-flame 2.4s linear 1}
@keyframes keep-lighter{0%,9%{opacity:0}10%,86%{opacity:1}87%,100%{opacity:0}}
@keyframes keep-flame{0%,25%{opacity:0;scale:0.4 0.3}28%{opacity:1;scale:1 1.15}34%{scale:0.85 0.9}40%{scale:1.05 1.2}46%{scale:0.9 0.95}52%{opacity:1;scale:1 1.1}57%,100%{opacity:0;scale:0.6 0.4}}
.smoke{background:#8d8d8d}
.keep .smoke{animation:keep-smoke 2.4s ease-out 1 both}
@keyframes keep-smoke{0%,55%{opacity:0;translate:0 0;scale:0.5}62%{opacity:0.55}100%{opacity:0;translate:var(--dx) var(--dy);scale:1.7}}
.wisp{position:absolute;pointer-events:none;opacity:0;animation:wisp 4.2s linear infinite;filter:drop-shadow(0 0 1px rgba(8,8,8,1)) drop-shadow(0 2px 2px rgba(0,0,0,0.45))}
.wisp-i{position:absolute;inset:0;background:#adadad}
.w1{animation-delay:-1.4s}.w2{animation-delay:-2.8s}
@keyframes wisp{0%{opacity:0;translate:0 0;rotate:0deg;scale:0.5}12%{opacity:0.78}55%{opacity:0.55}100%{opacity:0;translate:var(--dx) var(--dy);rotate:var(--r);scale:1.8}}
.jab .wisp{animation:wisp-trail .75s cubic-bezier(.2,.8,.2,1) 1}
@keyframes wisp-trail{0%{opacity:0.55;translate:0 -12px;scale:0.9}45%{opacity:0.3;translate:-48px -22px;scale:1.2}100%{opacity:0;translate:-74px -34px;scale:1.5}}
.hit .wisp{animation:wisp-scatter .9s cubic-bezier(.15,.7,.3,1) 1}
@keyframes wisp-scatter{0%{opacity:0.58;translate:0 0;rotate:0deg;scale:0.9}100%{opacity:0;translate:var(--sx) var(--sy);rotate:var(--r);scale:1.6}}
.keep .wisp{animation:none;opacity:0}
.mb-i{position:absolute;inset:0;background:BONEPAPER;border:1.5px solid BONELIGHT;border-radius:1px;box-shadow:0 2px 3px rgba(0,0,0,0.7)}
.mb-strip{position:absolute;left:1px;right:1px;top:1px;height:5px;background:BONEDARK}
.mb-mark{position:absolute;left:0;right:0;top:9px;text-align:center;font-family:'Top Secret', 'Courier New', monospace;font-size:9px;line-height:1;color:#3a342a;rotate:180deg}
.match .mb{animation:match-mb 1.9s linear 1}
.match .mb-i{animation:match-toss 1.9s cubic-bezier(.3,.6,.4,1) 1}
@keyframes match-mb{0%,17%{opacity:0}18%,84%{opacity:1}85%,100%{opacity:0}}
@keyframes match-toss{0%,30%{translate:0 0;rotate:0deg;scale:1 1}41%{translate:0 30px;rotate:200deg;scale:-1 1}52%,100%{translate:0 0;rotate:360deg;scale:1 1}}
"""
# bone paper (the past) is swapped in after the colour pass, so it stays bone
AFTER_GLOOM = {"BONEPAPER": "#a89e89", "BONELIGHT": "#b8af9c", "BONEDARK": "#6e6656"}
```

## Asset ids (rig/assets.json)

```json
{
 "tailK2": "7068a7689d994b93f048d3127a96e58c",
 "tailK1": "1d0b29844f62bf15f9e5970c7be2c93f",
 "thighB": "d31f1359cf6b22afa21cc2b90ae8ed20",
 "shinB": "99ef76ddb307f56328a6b87639f34574",
 "thighF": "79d98f2f791cd50b8129b79c4716ecc9",
 "shinF": "514a0f4ac98432775cda87147906c8aa",
 "upperF": "aeaa5214ae2bf99769603182916c3056",
 "foreF": "1a4d5477e118eb9c596fce16e1752042",
 "fistF": "1c075c6f09c42122ec2d694dbac660c9",
 "pointF": "d5c1b64a56c179b706ee624aa2aa1c64",
 "jabF": "7116579fcfbb8b32449d253ab40fc8a7",
 "tailR2": "72072e54b4a1c3aa52684b5a0c3f31e6",
 "tailR1": "a54a8fee62007ba2dc4a2af7f862ef34",
 "tailL2": "1539c6567b5137cea55d80d54fa3022e",
 "tailL1": "51e3f78f38275423456a38b32709ef53",
 "shirt": "d9137fd5dbbab451ea29dabb87b3932d",
 "coat": "934697ecf77d6800af732427ef3ddaa0",
 "head": "57c52f92efbae9a05ff4b57f90c533b4",
 "hat": "f1f7c9a4c04a4854950b3f7fd0234cc2",
 "upperB": "1d169559bf3342400dc924cdf68c7d26",
 "foreB": "2af4ae999f8315f9e184d0de693a329c",
 "fistB": "cca5e88c7283f73d582452efb0c871d9",
 "bg_skyline": "a1efd82e218c833993d8088336631227",
 "bg_lamp": "b1b9b92c5233f1a2b790dcc788faee1c"
}
```
