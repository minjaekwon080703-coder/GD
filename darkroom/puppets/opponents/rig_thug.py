"""Rig for the dock heavy (Kessler's first street opponent). Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "thug"
SEED = 11
LIGHT_X = 1          # key light from the upper right, as on Kessler's board
CREASE_CHANCE = 0.45
W, H = 800, 960

ROOT = (430, 930)
N = (428, 264)
WAIST = (428, 505)
FS, FE, FW = (320, 326), (308, 470), (304, 608)      # far arm (viewer's left, behind)
NS, NE, NW = (510, 326), (522, 470), (520, 608)      # near arm (viewer's right, in front)
FH, FK, FA = (402, 520), (398, 712), (394, 870)
NH, NK, NA = (456, 520), (462, 712), (468, 870)

PIECES = {
    # a 1920s man in a flat cap (#164677825); the brim's shadow swallows the eyes
    "head": dict(src="t_cap.png",
                 poly=[(893, 235), (920, 180), (965, 140), (1000, 125), (1060, 135), (1130, 160), (1195, 195), (1215, 235),
                       (1200, 270), (1150, 295), (1128, 302), (1115, 380), (1090, 432), (1050, 470), (1005, 482),
                       (962, 465), (936, 422), (926, 360), (925, 302), (900, 282)],
                 a=((1008, 486), N), b=((1004, 128), (432, 112)), shade=(0.5, 0.3), border=True, smooth=(5, 1.4), clahe=2.5,
                 ink=(0.38, 0.24, 0.18), clean=[((1008, 486), 60)]),
    # suspenders over a white tee (#284721306), widened into a barrel chest
    "torso": dict(src="t_braces.png",
                  poly=[(150, 905), (250, 845), (380, 780), (410, 700), (600, 692), (630, 765), (760, 805), (850, 850), (915, 905), (918, 1000),
                        (905, 1270), (905, 1600), (885, 1800), (868, 1995), (720, 2020), (585, 2036), (450, 2020), (330, 1995), (300, 1800), (238, 1600),
                        (208, 1330), (186, 1000)],
                  a=((515, 760), N), b=((585, 1995), (428, 514)), ws=1.3,
                  flare=dict(c=520, knots=[(690, 1.55), (790, 1.45), (870, 1.14), (1000, 1.14), (1400, 1.1), (2000, 1.16)]),
                  droop=dict(c=520, k=0.2, knots=[(860, 1.0), (1250, 0.0)]),
                  ink=(0.34, 0.16, 0.14), clean=[((515, 720), 170)]),
    # his own arms: short rolled sleeves (#284721306)
    "upperF": dict(src="t_braces.png",
                   poly=[(0, 905), (215, 905), (222, 1000), (215, 1340), (160, 1725), (20, 1735), (0, 1500)],
                   a=((110, 962), FS), b=((82, 1690), FE), ws=1.4, caps=[((110, 962), 105), ((82, 1690), 74)],
                   ink=(0.5, 0.2, 0.14)),
    "upperN": dict(src="t_braces.png",
                   poly=[(880, 940), (1110, 940), (1126, 1150), (1136, 1500), (1130, 1752), (1000, 1752),
                         (950, 1500), (902, 1250), (880, 1050)],
                   a=((1000, 1000), NS), b=((1055, 1722), NE), ws=1.4, caps=[((1000, 1000), 115), ((1055, 1722), 76)],
                   ink=(0.42, 0.2, 0.16)),
    # big bare forearms from the blacksmith (#454703316); the far one has his sun tattoo
    "foreF": dict(src="t_smith.png",
                  poly=[(330, 640), (400, 615), (470, 690), (560, 745), (640, 760), (690, 800), (700, 880), (650, 945),
                        (580, 935), (500, 880), (420, 800), (350, 720)],
                  a=((640, 870), FE), b=((390, 662), FW), ws=0.74, caps=[((640, 870), 64), ((390, 662), 52)],
                  ink=(0.5, 0.22, 0.14)),
    "foreN": dict(src="t_smith.png",
                  poly=[(1700, 760), (1760, 700), (1810, 640), (1850, 600), (1955, 630), (1940, 700), (1900, 790),
                        (1860, 870), (1810, 940), (1730, 952), (1690, 860)],
                  a=((1745, 870), NE), b=((1898, 622), NW), ws=0.76, caps=[((1745, 870), 78), ((1898, 622), 52)],
                  ink=(0.42, 0.22, 0.16)),
    # hands: fists from Kessler's parts bin, mirrored; the blacksmith's open hand for the grab
    "fistF": dict(src="fist.png", flip=True,
                  poly=[(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840),
                        (1450, 850), (1250, 820), (1185, 760), (1180, 560)],
                  a=((1690, 580), FW), b=((1205, 580), (304, 674)), caps=[((1690, 580), 110)], border=True,
                  ink=(0.62, 0.2, 0.1)),
    "fistN": dict(src="u_fist.png", flip=True,
                  poly=[(990, 430), (1100, 400), (1250, 410), (1400, 460), (1500, 520), (1535, 760), (1500, 950),
                        (1440, 1120), (1420, 1260), (1100, 1260), (1080, 1120), (1000, 900), (975, 700)],
                  a=((1255, 1150), NW), b=((1250, 430), (520, 680)), caps=[((1255, 1150), 150)], border=True,
                  ink=(0.5, 0.22, 0.16)),
    "swingN": dict(src="fist.png", flip=True,
                   poly=[(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800),
                         (1000, 850), (800, 770), (600, 750)],
                   a=((690, 565), NW), b=((1200, 565), (520, 682)), caps=[((690, 565), 130)], border=True,
                   ink=(0.5, 0.22, 0.16)),
    "openN": dict(src="t_smith.png",
                  poly=[(1822, 655), (1830, 430), (1855, 400), (1900, 450), (1960, 420), (2060, 358), (2130, 352),
                        (2172, 380), (2172, 462), (2120, 522), (2050, 572), (1980, 622), (1930, 662), (1870, 672)],
                  a=((1892, 632), NW), b=((2128, 392), (520, 712)), caps=[((1892, 632), 58)], border=True,
                  ink=(0.42, 0.22, 0.16)),
    # legs: thighs from Kessler's parts bin (mirrored walker, crossed-arms man), shins and boots (#314905250)
    "thighF": dict(src="walker.png", flip=True,
                   poly=[(820, 980), (1095, 980), (1100, 1250), (1085, 1480), (1040, 1530), (930, 1530), (880, 1470), (860, 1300)],
                   a=((958, 1010), FH), b=((985, 1485), FK), ws=1.0, caps=[((985, 1485), 62)],
                   ink=(0.74, 0.14, 0.08), clean=[((958, 990), 120)]),
    "thighN": dict(src="u_crossarms.png",
                   poly=[(690, 1000), (880, 1000), (875, 1250), (860, 1560), (820, 1625), (730, 1625), (700, 1560), (690, 1300)],
                   a=((785, 1030), NH), b=((790, 1565), NK), ws=1.35, caps=[((790, 1565), 64)],
                   ink=(0.7, 0.15, 0.1), clean=[((785, 1010), 110)]),
    "shinF": dict(src="t_boots.png",
                  poly=[(905, 0), (1430, 0), (1440, 300), (1445, 600), (1430, 900), (1440, 1100), (1395, 1260), (1395, 1500),
                        (1405, 1720), (1410, 1840), (1380, 1890), (1100, 1905), (750, 1910), (600, 1890), (585, 1830),
                        (620, 1760), (760, 1690), (880, 1620), (1000, 1520), (1050, 1350), (1060, 1220), (1080, 1100),
                        (1075, 900), (1040, 700), (990, 500), (940, 300)],
                  a=((1165, 60), FK), b=((1236, 1389), FA), ws=0.82, ink=(0.8, 0.12, 0.05), clean=[((1165, 0), 300)]),
    "shinN": dict(src="t_boots.png",
                  poly=[(905, 0), (1430, 0), (1440, 300), (1445, 600), (1430, 900), (1440, 1100), (1395, 1260), (1395, 1500),
                        (1405, 1720), (1410, 1840), (1380, 1890), (1100, 1905), (750, 1910), (600, 1890), (585, 1830),
                        (620, 1760), (760, 1690), (880, 1620), (1000, 1520), (1050, 1350), (1060, 1220), (1080, 1100),
                        (1075, 900), (1040, 700), (990, 500), (940, 300)],
                  a=((1165, 60), NK), b=((1236, 1389), NA), ws=0.86, ink=(0.74, 0.14, 0.08), clean=[((1165, 0), 300)]),
}
# draw order, back to front (the board nests groups in this order too)
ORDER = ["thighF", "shinF", "thighN", "shinN", "upperF", "foreF", "fistF", "torso", "head",
         "upperN", "foreN", "fistN", "swingN", "openN"]
GROUPS = {   # name: (parent, pivot)
    "root": (None, ROOT),
    "legF": ("root", FH), "shinF": ("legF", FK),
    "legN": ("root", NH), "shinN": ("legN", NK),
    "torso": ("root", WAIST),
    "fu": ("torso", FS), "ff": ("fu", FE), "fh": ("ff", FW),
    "head": ("torso", N),
    "nu": ("torso", NS), "nf": ("nu", NE), "nh": ("nf", NW),
}
PIECE_GROUP = {"thighF": "legF", "shinF": "shinF", "thighN": "legN", "shinN": "shinN", "torso": "torso", "head": "head",
               "upperF": "fu", "foreF": "ff", "fistF": "fh", "upperN": "nu", "foreN": "nf",
               "fistN": "nh", "swingN": "nh", "openN": "nh"}
HANDS = {"nh": ["fistN", "swingN", "openN"]}   # hand swaps: the first one shows at rest

# poses: degrees from rest; positive turns clockwise, so a hanging arm swings forward (to his front, the left)
STAND = {"legF": 2, "shinF": -1, "legN": -3, "shinN": 2, "fu": 4, "ff": 6, "nu": 2, "nf": 4, "head": 0}
WIND = {**STAND, "torso": 7, "head": 4, "nu": -48, "nf": -38, "nh": -10, "fu": 14, "ff": 20,
        "legF": -6, "shinF": 4, "legN": 6, "shinN": 2}
SWING = {**STAND, "torso": -14, "head": -6, "nu": 108, "nf": 14, "nh": 8, "fu": -24, "ff": -30,
         "legF": -14, "shinF": 8, "legN": 22, "shinN": -8}
REACH = {**STAND, "torso": -12, "head": -4, "nu": 74, "nf": 8, "nh": -6, "fu": -8, "ff": 0,
         "legF": -8, "shinF": 4, "legN": 16, "shinN": -6}
HAUL = {**STAND, "torso": 6, "head": 4, "nu": 34, "nf": 70, "nh": 0, "fu": 10, "ff": 18,
        "legF": 6, "shinF": 0, "legN": 2, "shinN": 4}
HIT = {**STAND, "torso": 16, "head": 16, "nu": -36, "nf": -48, "fu": -30, "ff": -40,
       "legF": -6, "shinF": 6, "legN": 10, "shinN": 8}

HALF = {**STAND, "torso": 5, "head": 4}
# ---- board: z-order tree, fasteners, idle, moves, buttons
TREE = ("root", [("legF", ["thighF", ("shinF", ["shinF"])]), ("legN", ["thighN", ("shinN", ["shinN"])]),
                 ("torso", [("fu", ["upperF", ("ff", ["foreF", ("fh", ["fistF"])])]), "torso", ("head", ["head"]),
                            ("nu", ["upperN", ("nf", ["foreN", ("nh", ["fistN", "swingN", "openN"])])])])])
JOINTS_SKIP = ("root", "torso")
BRAD_IN_PARENT = ("fu", "head")   # the far shoulder's fastener shows on the chest; the neck's sits under his chin
CLASSES = {"fistN": "pf-fist", "swingN": "pf-swing", "openN": "pf-open"}
IDLE = {
    "root": ([("0%,100%", 0, "0 0"), ("50%", 0, "0 2px")], "3.2s", "0s"),
    "torso": ([("0%,100%", 0, None), ("50%", -1.2, None)], "3.2s", "0s"),
    "head": ([("0%,100%", 0, None), ("50%", 1.5, None)], "4.6s", "-.6s"),
    "fu": ([("0%,100%", STAND["fu"], None), ("50%", STAND["fu"] + 2, None)], "3.2s", "-.4s"),
    "nu": ([("0%,100%", STAND["nu"], None), ("50%", STAND["nu"] - 2, None)], "3.2s", "-.9s"),
    "nh": ([("0%,100%", 0, None), ("50%", -4, None)], "2.4s", "0s"),
}
MOVES = {
    "swing": ([("0%", STAND), ("28%", WIND), ("46%,62%", SWING), ("100%", STAND)],
              [("0%", "0 0"), ("28%", "8px 0"), ("46%,62%", "-26px 0"), ("100%", "0 0")], "1.1s", "cubic-bezier(.3,.6,.3,1)"),
    "grab": ([("0%", STAND), ("26%,40%", REACH), ("58%,80%", HAUL), ("100%", STAND)],
             [("0%", "0 0"), ("26%,40%", "-14px 0"), ("58%,80%", "6px 0"), ("100%", "0 0")], "1.4s", "ease-in-out"),
    "hit": ([("0%", STAND), ("18%", HIT), ("50%", HALF), ("100%", STAND)],
            [("0%", "0 0"), ("18%", "30px 0"), ("50%", "8px 0"), ("100%", "0 0")], ".9s", "cubic-bezier(.2,.7,.3,1)"),
}
EXTRA_CSS = """.pf-swing,.pf-open{opacity:0}
.swing .pf-fist{animation:swing-fist 1.1s linear 1}
.swing .pf-swing{animation:swing-sw 1.1s linear 1}
@keyframes swing-fist{0%,19%{opacity:1}20%,79%{opacity:0}80%,100%{opacity:1}}
@keyframes swing-sw{0%,19%{opacity:0}20%,79%{opacity:1}80%,100%{opacity:0}}
.grab .pf-fist{animation:grab-fist 1.4s linear 1}
.grab .pf-open{animation:grab-open 1.4s linear 1}
@keyframes grab-fist{0%,13%{opacity:1}14%,45%{opacity:0}46%,100%{opacity:1}}
@keyframes grab-open{0%,13%{opacity:0}14%,45%{opacity:1}46%,100%{opacity:0}}
"""
BUTTONS = [("SWING", "swing", 1160), ("GRAB", "grab", 1460), ("TAKE A HIT", "hit", 960)]
TITLE, TAG = "Dock heavy", "[STREET]"
