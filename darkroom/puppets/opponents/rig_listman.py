"""Rig for the man off the list (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "listman"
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

PIECES = {'head': {'src': 'n_leaner.png', 'poly': [(475, 352), (500, 310), (590, 283), (650, 310), (667, 370), (647, 420), (642, 440), (600, 482), (560, 482), (520, 455), (513, 400), (508, 375)], 'a': ((585, 480), (428, 264)), 'b': ((580, 290), (430, 98)), 'flip': False, 'border': True, 'smooth': (9, 2.6), 'clahe': 1.5, 'ink': (0.34, 0.26, 0.2), 'clean': [((585, 480), 60)]}, 'torso': {'src': 'x_overcoat.png', 'poly': [(130, 180), (65, 230), (55, 400), (50, 700), (110, 800), (265, 800), (280, 600), (280, 400), (285, 230), (200, 180)], 'a': ((160, 185), (428, 264)), 'b': ((160, 480), (428, 505)), 'ws': 0.95, 'flip': False, 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'clean': [((160, 185), 60)], 'inpaint': [[(30, 455), (75, 455), (75, 500), (30, 500)], [(270, 410), (310, 410), (310, 470), (270, 470)]]}, 'upperF': {'src': 'x_capsuit.png', 'poly': [(331, 256), (356, 442), (419, 434), (394, 248)], 'a': ((365, 270), (352, 330)), 'b': ((385, 420), (342, 470)), 'ws': 1.0, 'caps': [((365, 270), 30), ((385, 420), 29)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False, 'flip': True}, 'foreF': {'src': 'x_capsuit.png', 'poly': [(372, 392), (279, 516), (323, 548), (416, 424)], 'a': ((385, 420), (342, 470)), 'b': ((310, 520), (338, 606)), 'ws': 1.0, 'caps': [((385, 420), 26), ((310, 520), 24)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False, 'flip': True}, 'upperN': {'src': 'x_capsuit.png', 'poly': [(331, 256), (356, 442), (419, 434), (394, 248)], 'a': ((365, 270), (502, 330)), 'b': ((385, 420), (510, 470)), 'ws': 1.0, 'caps': [((365, 270), 30), ((385, 420), 29)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'foreN': {'src': 'x_capsuit.png', 'poly': [(372, 392), (279, 516), (323, 548), (416, 424)], 'a': ((385, 420), (510, 470)), 'b': ((310, 520), (508, 606)), 'ws': 1.0, 'caps': [((385, 420), 26), ((310, 520), 24)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistF': {'src': 'x_blacksuit.png', 'poly': [(74, 588), (91, 634), (143, 614), (126, 568)], 'a': ((100, 578), (338, 606)), 'b': ((115, 618), (338, 666)), 'ws': 1.0, 'caps': [((100, 578), 27)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistN': {'src': 'x_blacksuit.png', 'poly': [(381, 563), (395, 619), (453, 605), (439, 549)], 'a': ((410, 556), (508, 606)), 'b': ((422, 605), (508, 666)), 'ws': 1.0, 'caps': [((410, 556), 28)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'swingN': {'src': 'x_blacksuit.png', 'poly': [(381, 563), (395, 619), (453, 605), (439, 549)], 'a': ((410, 556), (508, 606)), 'b': ((422, 605), (508, 666)), 'ws': 1.0, 'caps': [((410, 556), 28)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'openN': {'src': 'x_blacksuit.png', 'poly': [(381, 563), (395, 619), (453, 605), (439, 549)], 'a': ((410, 556), (508, 606)), 'b': ((422, 605), (508, 666)), 'ws': 1.0, 'caps': [((410, 556), 28)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'thighF': {'src': 'u_crossarms.png', 'poly': [(483, 1068), (530, 1559), (719, 1541), (673, 1050)], 'a': ((580, 1080), (404, 520)), 'b': ((620, 1500), (400, 712)), 'ws': 1.0, 'caps': [((620, 1500), 86)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((580, 1080), 95)]}, 'shinF': {'src': 'u_crossarms.png', 'poly': [(540, 1474), (572, 2014), (824, 1974), (688, 1450)], 'a': ((620, 1500), (400, 712)), 'b': ((680, 1880), (396, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((620, 1500), 75)]}, 'thighN': {'src': 'u_crossarms.png', 'poly': [(663, 1070), (722, 1562), (910, 1539), (852, 1048)], 'a': ((760, 1080), (454, 520)), 'b': ((810, 1500), (460, 712)), 'ws': 1.0, 'caps': [((810, 1500), 86)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((760, 1080), 95)]}, 'shinN': {'src': 'u_crossarms.png', 'poly': [(730, 1461), (761, 2140), (1015, 2108), (878, 1443)], 'a': ((810, 1500), (460, 712)), 'b': ((870, 1980), (464, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((810, 1500), 75)]}}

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
TITLE, TAG = "Man off the list", "[STREET]"
