"""Rig for the doorman (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "doorman"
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

PIECES = {'head': {'src': 'n_tophat.png', 'poly': [(365, 95), (560, 78), (795, 95), (780, 380), (850, 355), (868, 410), (800, 520), (772, 560), (772, 690), (700, 790), (590, 812), (480, 790), (415, 690), (400, 560), (320, 500), (286, 400), (320, 365), (378, 390)], 'a': ((590, 800), (428, 264)), 'b': ((585, 88), (430, 54)), 'flip': False, 'border': True, 'smooth': (9, 2.6), 'clahe': 1.5, 'ink': (0.34, 0.26, 0.2), 'clean': [((590, 800), 60)]}, 'torso': {'src': 'n_tophat.png', 'poly': [(430, 790), (345, 745), (300, 620), (120, 690), (30, 860), (50, 1300), (130, 1690), (1000, 1690), (1090, 1300), (1130, 900), (1010, 700), (850, 620), (835, 750), (750, 790)], 'a': ((590, 760), (428, 264)), 'b': ((590, 1500), (428, 505)), 'ws': 0.72, 'flip': False, 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'clean': [((590, 760), 60)]}, 'upperF': {'src': 'n_butler.png', 'poly': [(313, 106), (276, 515), (367, 524), (404, 115)], 'a': ((355, 150), (352, 330)), 'b': ((325, 480), (342, 470)), 'ws': 1.0, 'caps': [((355, 150), 44), ((325, 480), 41)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'foreF': {'src': 'n_butler.png', 'poly': [(285, 449), (294, 783), (372, 781), (363, 447)], 'a': ((325, 480), (342, 470)), 'b': ((332, 750), (338, 606)), 'ws': 1.0, 'caps': [((325, 480), 37), ((332, 750), 35)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'upperN': {'src': 'n_butler.png', 'poly': [(771, 115), (808, 524), (899, 515), (862, 106)], 'a': ((820, 150), (502, 330)), 'b': ((850, 480), (510, 470)), 'ws': 1.0, 'caps': [((820, 150), 44), ((850, 480), 41)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'foreN': {'src': 'n_butler.png', 'poly': [(811, 447), (809, 782), (887, 783), (889, 448)], 'a': ((850, 480), (510, 470)), 'b': ((848, 750), (508, 606)), 'ws': 1.0, 'caps': [((850, 480), 37), ((848, 750), 35)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistF': {'src': 'n_butler.png', 'poly': [(304, 775), (335, 907), (417, 888), (386, 755)], 'a': ((345, 765), (338, 606)), 'b': ((372, 880), (338, 666)), 'ws': 1.0, 'caps': [((345, 765), 40)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistN': {'src': 'n_butler.png', 'poly': [(806, 751), (760, 877), (838, 906), (884, 779)], 'a': ((845, 765), (508, 606)), 'b': ((805, 875), (508, 666)), 'ws': 1.0, 'caps': [((845, 765), 40)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'swingN': {'src': 'n_butler.png', 'poly': [(806, 751), (760, 877), (838, 906), (884, 779)], 'a': ((845, 765), (508, 606)), 'b': ((805, 875), (508, 666)), 'ws': 1.0, 'caps': [((845, 765), 40)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'openN': {'src': 'n_butler.png', 'poly': [(806, 751), (760, 877), (838, 906), (884, 779)], 'a': ((845, 765), (508, 606)), 'b': ((805, 875), (508, 666)), 'ws': 1.0, 'caps': [((845, 765), 40)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'thighF': {'src': 'n_butler.png', 'poly': [(431, 883), (419, 1234), (559, 1238), (570, 887)], 'a': ((500, 900), (404, 520)), 'b': ((490, 1200), (400, 712)), 'ws': 1.0, 'caps': [((490, 1200), 63)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((500, 900), 70)]}, 'shinF': {'src': 'n_butler.png', 'poly': [(427, 1173), (400, 1653), (611, 1646), (551, 1169)], 'a': ((490, 1200), (400, 712)), 'b': ((500, 1490), (396, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((490, 1200), 62)]}, 'thighN': {'src': 'n_butler.png', 'poly': [(580, 887), (591, 1238), (731, 1234), (719, 883)], 'a': ((650, 900), (454, 520)), 'b': ((660, 1200), (460, 712)), 'ws': 1.0, 'caps': [((660, 1200), 63)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((650, 900), 70)]}, 'shinN': {'src': 'n_butler.png', 'poly': [(599, 1169), (539, 1646), (750, 1653), (723, 1173)], 'a': ((660, 1200), (460, 712)), 'b': ((650, 1490), (464, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((660, 1200), 62)]}}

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
TITLE, TAG = "Doorman", "[STREET]"
