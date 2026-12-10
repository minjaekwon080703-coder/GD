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
                   a=((660, 1700), SKL), b=((658, 2020), TL2), ws=0.5, ink=(0.78, 0.12, 0.07), border=True),
    "tailL2": dict(src="AdobeStock_143525437_noir-figure_cutout.png",
                   poly=[(402, 1990), (916, 1990), (920, 2150), (935, 2358), (250, 2358), (300, 2150), (395, 2060)],
                   a=((658, 2020), TL2), b=((640, 2358), (262, 792)), ws=0.5, caps=[((658, 2020), 258)],
                   ink=(0.78, 0.12, 0.07), border=True),
    "tailR1": dict(src="AdobeStock_143525437_noir-figure_cutout.png",
                   poly=[(905, 1690), (1185, 1690), (1190, 1900), (1205, 2040), (916, 2040), (912, 1900)],
                   a=((1045, 1700), SKR), b=((1058, 2020), TR2), ws=0.5, ink=(0.76, 0.13, 0.08), border=True),
    "tailR2": dict(src="AdobeStock_143525437_noir-figure_cutout.png",
                   poly=[(916, 1990), (1200, 1990), (1240, 2050), (1300, 2358), (935, 2358), (920, 2150)],
                   a=((1058, 2020), TR2), b=((1090, 2358), (368, 792)), ws=0.5, caps=[((1058, 2020), 148)],
                   ink=(0.76, 0.13, 0.08), border=True),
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

# ---------------- Ray Doyle: a kid in his father's too-big grey suit, no hat (Stock 1173601708 + 1020500156) ----------------
BOY, GREY = "AdobeStock_1173601708_boy-suit_cutout.png", "AdobeStock_1020500156_grey-suit_cutout.png"
_THIGH = [(503, 1500), (788, 1500), (806, 1782), (788, 2063), (788, 2251), (656, 2288), (563, 2157), (516, 1876)]
_SHIN = [(647, 2119), (825, 2119), (844, 2438), (872, 2663), (891, 2776), (882, 2860), (497, 2870), (506, 2804), (619, 2738), (731, 2663), (694, 2438)]
_UPPER = [(990, 715), (1060, 700), (1140, 730), (1153, 844), (1125, 1125), (1107, 1238), (1013, 1257), (975, 1032), (957, 788)]
_FORE = [(1013, 1144), (1125, 1200), (1107, 1313), (1022, 1463), (994, 1557), (881, 1538), (863, 1482), (938, 1313), (975, 1200)]
PIECES.update({
    "head": dict(src=BOY, shade=True,
                 poly=[(1110, 230), (1250, 175), (1420, 180), (1560, 250), (1600, 330), (1580, 420), (1500, 500), (1490, 600),
                       (1420, 700), (1330, 775), (1230, 790), (1170, 760), (1120, 700), (1100, 620), (1085, 560), (1075, 450), (1085, 330)],
                 a=((1290, 780), (300, 232)), b=((1300, 330), (302, 140)), ink=(0.62, 0.16, 0.12), border=True, dots=False),
    "coat": dict(src=BOY,
                 poly=[(1080, 800), (1190, 800), (1350, 820), (1430, 790), (1560, 880), (1690, 960), (1720, 1100), (1740, 1400),
                       (1760, 1700), (1790, 2000), (1800, 2110), (1500, 2060), (1250, 2040), (900, 2080), (600, 2100), (660, 1800),
                       (720, 1550), (800, 1300), (840, 1150), (900, 1000), (990, 890), (1040, 830)],
                 a=((1225, 830), (300, 222)), b=((1250, 2000), (302, 448)), ws=1.32, ink=(0.5, 0.2, 0.16), border=True),
    "thighF": dict(src=GREY, flip=True, poly=_THIGH, a=((650, 1540), FHIP), b=((735, 2200), FK), ws=0.7,
                   caps=[((735, 2200), 80)], ink=(0.6, 0.18, 0.12)),
    "shinF": dict(src=GREY, flip=True, poly=_SHIN, a=((740, 2190), FK), b=((820, 2700), FA), ws=0.75,
                  caps=[((740, 2190), 80)], ink=(0.6, 0.18, 0.12)),
    "thighB": dict(src=GREY, flip=True, poly=_THIGH, a=((650, 1540), BHIP), b=((735, 2200), BK), ws=0.66,
                   caps=[((735, 2200), 80)], ink=(0.74, 0.14, 0.08)),
    "shinB": dict(src=GREY, flip=True, poly=_SHIN, a=((740, 2190), BK), b=((820, 2700), BA), ws=0.7,
                  caps=[((740, 2190), 80)], ink=(0.74, 0.14, 0.08)),
    "upperF": dict(src=GREY, poly=_UPPER, a=((1065, 720), FS), b=((1060, 1220), FE), ws=0.95,
                   caps=[((1065, 770), 55), ((1060, 1220), 70)], ink=(0.64, 0.18, 0.12)),
    "foreF": dict(src=GREY, poly=_FORE, a=((1060, 1210), FE), b=((930, 1520), FW), ws=0.95,
                  caps=[((1060, 1210), 70)], ink=(0.62, 0.18, 0.12)),
    "upperB": dict(src=GREY, poly=_UPPER, a=((1065, 720), BS), b=((1060, 1220), BE), ws=1.0,
                   caps=[((1065, 770), 55), ((1060, 1220), 70)], ink=(0.5, 0.2, 0.15), border=True),
    "foreB": dict(src=GREY, poly=_FORE, a=((1060, 1210), BE), b=((930, 1520), BW), ws=1.0,
                  caps=[((1060, 1210), 70)], ink=(0.5, 0.2, 0.15), border=True),
})
ORDER = ["thighB", "shinB", "thighF", "shinF", "upperF", "foreF", "fistF", "pointF", "jabF",
         "coat", "head", "upperB", "foreB", "fistB"]
