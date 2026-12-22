"""Rig for the bottle thrower (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "bottles"
SEED = 11
LIGHT_X = 1          # key light from the upper right, as on Kessler's board
CREASE_CHANCE = 0.45
W, H = 800, 960

ROOT = (430, 930)
N = (428, 264)
WAIST = (428, 505)
FS, FE, FW = (352, 330), (342, 470), (338, 606)      # far arm (viewer's left, behind)
NS, NE, NW = (502, 330), (510, 470), (508, 606)      # near arm (viewer's right, in front)
FH, FK, FA = (404, 520), (400, 712), (396, 870)
NH, NK, NA = (454, 520), (460, 712), (464, 870)

PIECES = {'head': {'src': 'k_bottles.png', 'poly': [(-40, -40), (653, -40), (653, 715), (-40, 715)], 'a': ((300, 660), (428, 264)), 'b': ((330, 8), (430, 98)), 'flip': False, 'border': True, 'smooth': (9, 2.6), 'clahe': 1.5, 'ink': (0.34, 0.26, 0.2), 'clean': [((300, 660), 60)]}, 'torso': {'src': 't_braces.png', 'poly': [(560, 800), (380, 880), (300, 1000), (290, 1500), (330, 2000), (330, 2150), (1040, 2150), (1060, 1700), (1080, 1000), (1000, 900), (820, 820)], 'a': ((660, 830), (428, 264)), 'b': ((680, 1900), (428, 505)), 'ws': 0.8, 'flip': False, 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'clean': [((660, 830), 60)]}, 'upperF': {'src': 't_braces.png', 'poly': [(0, 905), (215, 905), (222, 1000), (215, 1340), (160, 1725), (20, 1735), (0, 1500)], 'a': ((110, 962), (352, 330)), 'b': ((82, 1690), (342, 470)), 'ws': 1.19, 'caps': [((110, 962), 105), ((82, 1690), 74)], 'ink': (0.5, 0.2, 0.14)}, 'foreF': {'src': 't_smith.png', 'poly': [(330, 640), (400, 615), (470, 690), (560, 745), (640, 760), (690, 800), (700, 880), (650, 945), (580, 935), (500, 880), (420, 800), (350, 720)], 'a': ((640, 870), (342, 470)), 'b': ((390, 662), (338, 606)), 'ws': 0.629, 'caps': [((640, 870), 64), ((390, 662), 52)], 'ink': (0.5, 0.22, 0.14)}, 'upperN': {'src': 't_braces.png', 'poly': [(880, 940), (1110, 940), (1126, 1150), (1136, 1500), (1130, 1752), (1000, 1752), (950, 1500), (902, 1250), (880, 1050)], 'a': ((1000, 1000), (502, 330)), 'b': ((1055, 1722), (510, 470)), 'ws': 1.19, 'caps': [((1000, 1000), 115), ((1055, 1722), 76)], 'ink': (0.42, 0.2, 0.16)}, 'foreN': {'src': 't_smith.png', 'poly': [(1700, 760), (1760, 700), (1810, 640), (1850, 600), (1955, 630), (1940, 700), (1900, 790), (1860, 870), (1810, 940), (1730, 952), (1690, 860)], 'a': ((1745, 870), (510, 470)), 'b': ((1898, 622), (508, 606)), 'ws': 0.646, 'caps': [((1745, 870), 78), ((1898, 622), 52)], 'ink': (0.42, 0.22, 0.16)}, 'fistF': {'src': 'fist.png', 'flip': True, 'poly': [(1185, 400), (1300, 380), (1500, 370), (1700, 370), (1760, 420), (1760, 780), (1650, 840), (1450, 850), (1250, 820), (1185, 760), (1180, 560)], 'a': ((1690, 580), (338, 606)), 'b': ((1205, 580), (338, 672)), 'caps': [((1690, 580), 110)], 'border': True, 'ink': (0.62, 0.2, 0.1)}, 'swingN': {'src': 'fist.png', 'flip': True, 'poly': [(600, 380), (800, 370), (1000, 360), (1150, 380), (1205, 430), (1212, 700), (1150, 800), (1000, 850), (800, 770), (600, 750)], 'a': ((690, 565), (508, 606)), 'b': ((1200, 565), (508, 680)), 'caps': [((690, 565), 130)], 'border': True, 'ink': (0.5, 0.22, 0.16)}, 'openN': {'src': 't_smith.png', 'poly': [(1822, 655), (1830, 430), (1855, 400), (1900, 450), (1960, 420), (2060, 358), (2130, 352), (2172, 380), (2172, 462), (2120, 522), (2050, 572), (1980, 622), (1930, 662), (1870, 672)], 'a': ((1892, 632), (508, 606)), 'b': ((2128, 392), (508, 710)), 'caps': [((1892, 632), 58)], 'border': True, 'ink': (0.42, 0.22, 0.16)}, 'fistN': {'src': 'k_bottle.png', 'poly': [(100, -20), (560, -20), (560, 1458), (100, 1458)], 'a': ((330, 20), (508, 602)), 'b': ((330, 1440), (508, 806)), 'ws': 1.0, 'flip': False, 'border': True, 'smooth': (5, 1.4), 'ink': (0.42, 0.26, 0.18)}, 'thighF': {'src': 'u_crossarms.png', 'poly': [(483, 1068), (530, 1559), (719, 1541), (673, 1050)], 'a': ((580, 1080), (404, 520)), 'b': ((620, 1500), (400, 712)), 'ws': 1.0, 'caps': [((620, 1500), 86)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((580, 1080), 95)]}, 'shinF': {'src': 'u_crossarms.png', 'poly': [(540, 1474), (572, 2014), (824, 1974), (688, 1450)], 'a': ((620, 1500), (400, 712)), 'b': ((680, 1880), (396, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((620, 1500), 75)]}, 'thighN': {'src': 'u_crossarms.png', 'poly': [(663, 1070), (722, 1562), (910, 1539), (852, 1048)], 'a': ((760, 1080), (454, 520)), 'b': ((810, 1500), (460, 712)), 'ws': 1.0, 'caps': [((810, 1500), 86)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((760, 1080), 95)]}, 'shinN': {'src': 'u_crossarms.png', 'poly': [(730, 1461), (761, 2140), (1015, 2108), (878, 1443)], 'a': ((810, 1500), (460, 712)), 'b': ((870, 1980), (464, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((810, 1500), 75)]}}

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
STAND = {**{}, **{"legF": 2, "shinF": -1, "legN": -3, "shinN": 2, "fu": 4, "ff": 6, "nu": 2, "nf": 4, "head": 0}}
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
TITLE, TAG = "Bottle thrower", "[STREET]"
