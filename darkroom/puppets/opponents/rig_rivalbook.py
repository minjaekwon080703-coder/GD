"""Rig for the rival bookkeeper (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "rivalbook"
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

PIECES = {'head': {'src': 'k_rivalbook.png', 'poly': [(-40, -40), (910, -40), (910, 1151), (-40, 1151)], 'a': ((430, 1060), (428, 264)), 'b': ((440, 10), (430, 98)), 'flip': False, 'border': True, 'smooth': (9, 2.6), 'clahe': 1.5, 'ink': (0.34, 0.26, 0.2), 'clean': [((430, 1060), 60)]}, 'torso': {'src': 'm_vest.png', 'poly': [(1110, 1010), (1250, 962), (1400, 930), (1520, 960), (1700, 960), (1850, 1000), (2020, 1080), (1962, 1250), (1946, 1571), (1085, 1571), (1080, 1300), (1070, 1100)], 'a': ((1530, 950), (420, 264)), 'b': ((1515, 1540), (424, 535)), 'ws': 0.5, 'ink': (0.42, 0.2, 0.14), 'clean': [((1530, 930), 150)]}, 'upperF': {'src': 'm_vest.png', 'poly': [(895, 1110), (975, 1040), (1085, 1060), (1092, 1300), (1085, 1571), (902, 1571), (892, 1300)], 'a': ((1000, 1125), (312, 309)), 'b': ((992, 1560), (306, 440)), 'ws': 0.78, 'caps': [((1000, 1125), 92)], 'ink': (0.5, 0.2, 0.14)}, 'foreF': {'src': 'm_phone.png', 'poly': [(1062, 600), (1110, 560), (1200, 575), (1262, 600), (1332, 680), (1386, 780), (1386, 860), (1340, 896), (1270, 882), (1200, 822), (1130, 742), (1080, 682)], 'a': ((1352, 852), (306, 440)), 'b': ((1112, 604), (302, 575)), 'ws': 0.6, 'caps': [((1352, 852), 62)], 'ink': (0.5, 0.22, 0.14)}, 'upperN': {'src': 'm_vest.png', 'poly': [(1935, 1120), (2050, 1098), (2152, 1200), (2186, 1400), (2192, 1571), (1958, 1571), (1940, 1300)], 'a': ((2052, 1182), (528, 322)), 'b': ((2076, 1560), (534, 452)), 'ws': 0.78, 'caps': [((2052, 1182), 98)], 'ink': (0.38, 0.2, 0.16)}, 'foreN': {'src': 'm_phone.png', 'poly': [(1062, 600), (1110, 560), (1200, 575), (1262, 600), (1332, 680), (1386, 780), (1386, 860), (1340, 896), (1270, 882), (1200, 822), (1130, 742), (1080, 682)], 'a': ((1352, 852), (534, 452)), 'b': ((1112, 604), (530, 587)), 'ws': 0.62, 'caps': [((1352, 852), 62)], 'ink': (0.36, 0.22, 0.18)}, 'fistF': {'src': 'x_blacksuit.png', 'poly': [(74, 588), (91, 634), (143, 614), (126, 568)], 'a': ((100, 578), (338, 606)), 'b': ((115, 618), (338, 666)), 'ws': 1.0, 'caps': [((100, 578), 27)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'swingN': {'src': 'x_blacksuit.png', 'poly': [(381, 563), (395, 619), (453, 605), (439, 549)], 'a': ((410, 556), (508, 606)), 'b': ((422, 605), (508, 666)), 'ws': 1.0, 'caps': [((410, 556), 28)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'openN': {'src': 'x_blacksuit.png', 'poly': [(381, 563), (395, 619), (453, 605), (439, 549)], 'a': ((410, 556), (508, 606)), 'b': ((422, 605), (508, 666)), 'ws': 1.0, 'caps': [((410, 556), 28)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistN': {'src': 'k_ledger.png', 'poly': [(103, -20), (757, -20), (757, 1301), (103, 1301)], 'a': ((400, 30), (508, 602)), 'b': ((400, 1280), (502, 778)), 'ws': 1.0, 'flip': False, 'border': True, 'smooth': (5, 1.4), 'ink': (0.42, 0.26, 0.18)}, 'thighF': {'src': 'n_carte.png', 'poly': [(409, 802), (386, 1130), (489, 1137), (513, 810)], 'a': ((460, 820), (404, 520)), 'b': ((440, 1100), (400, 712)), 'ws': 1.0, 'caps': [((440, 1100), 47)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((460, 820), 52)]}, 'shinF': {'src': 'n_carte.png', 'poly': [(405, 1072), (337, 1465), (466, 1479), (480, 1080)], 'a': ((440, 1100), (400, 712)), 'b': ((415, 1340), (396, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((440, 1100), 38)]}, 'thighN': {'src': 'n_carte.png', 'poly': [(557, 840), (575, 1144), (679, 1138), (661, 834)], 'a': ((610, 850), (454, 520)), 'b': ((625, 1110), (460, 712)), 'ws': 1.0, 'caps': [((625, 1110), 47)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((610, 850), 52)]}, 'shinN': {'src': 'n_carte.png', 'poly': [(586, 1092), (576, 1423), (705, 1417), (662, 1088)], 'a': ((625, 1110), (460, 712)), 'b': ((635, 1310), (464, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((625, 1110), 38)]}}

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
TITLE, TAG = "Rival bookkeeper", "[STREET]"
