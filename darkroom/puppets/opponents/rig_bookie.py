"""Rig for the bookie (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "bookie"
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

PIECES = {'head': {'src': 'n_carte.png', 'poly': [(453, 352), (480, 330), (490, 270), (530, 246), (590, 255), (615, 310), (622, 330), (603, 370), (592, 430), (560, 452), (520, 440), (508, 400), (498, 370)], 'a': ((550, 450), (428, 264)), 'b': ((545, 250), (430, 98)), 'flip': False, 'border': True, 'smooth': (9, 2.6), 'clahe': 1.5, 'ink': (0.34, 0.26, 0.2), 'clean': [((550, 450), 60)]}, 'torso': {'src': 'x_capsuit.png', 'poly': [(150, 200), (112, 280), (105, 460), (100, 690), (170, 690), (200, 560), (300, 640), (320, 520), (330, 300), (260, 200)], 'a': ((200, 195), (428, 264)), 'b': ((200, 500), (428, 505)), 'ws': 1.0, 'flip': False, 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'clean': [((200, 195), 60)]}, 'upperF': {'src': 'n_carte.png', 'poly': [(659, 522), (684, 745), (751, 738), (726, 515)], 'a': ((695, 540), (352, 330)), 'b': ((715, 720), (342, 470)), 'ws': 1.0, 'caps': [((695, 540), 32), ((715, 720), 31)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False, 'flip': True}, 'foreF': {'src': 'n_carte.png', 'poly': [(687, 701), (681, 887), (738, 889), (744, 703)], 'a': ((715, 720), (342, 470)), 'b': ((710, 870), (338, 606)), 'ws': 1.0, 'caps': [((715, 720), 27), ((710, 870), 26)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False, 'flip': True}, 'upperN': {'src': 'n_carte.png', 'poly': [(659, 522), (684, 745), (751, 738), (726, 515)], 'a': ((695, 540), (502, 330)), 'b': ((715, 720), (510, 470)), 'ws': 1.0, 'caps': [((695, 540), 32), ((715, 720), 31)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'foreN': {'src': 'n_carte.png', 'poly': [(687, 701), (681, 887), (738, 889), (744, 703)], 'a': ((715, 720), (510, 470)), 'b': ((710, 870), (508, 606)), 'ws': 1.0, 'caps': [((715, 720), 27), ((710, 870), 26)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistF': {'src': 'x_blacksuit.png', 'poly': [(74, 588), (91, 634), (143, 614), (126, 568)], 'a': ((100, 578), (338, 606)), 'b': ((115, 618), (338, 666)), 'ws': 1.0, 'caps': [((100, 578), 27)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistN': {'src': 'p_card.png', 'poly': [(30, 30), (330, 30), (330, 470), (30, 470)], 'a': ((180, 40), (500, 612)), 'b': ((180, 460), (484, 690)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': True}, 'swingN': {'src': 'n_carte.png', 'poly': [(684, 876), (671, 962), (726, 971), (740, 884)], 'a': ((712, 880), (508, 606)), 'b': ((700, 955), (508, 666)), 'ws': 1.0, 'caps': [((712, 880), 27)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'openN': {'src': 'n_carte.png', 'poly': [(684, 876), (671, 962), (726, 971), (740, 884)], 'a': ((712, 880), (508, 606)), 'b': ((700, 955), (508, 666)), 'ws': 1.0, 'caps': [((712, 880), 27)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'thighF': {'src': 'n_carte.png', 'poly': [(409, 802), (386, 1130), (489, 1137), (513, 810)], 'a': ((460, 820), (404, 520)), 'b': ((440, 1100), (400, 712)), 'ws': 1.0, 'caps': [((440, 1100), 47)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((460, 820), 52)]}, 'shinF': {'src': 'n_carte.png', 'poly': [(405, 1072), (337, 1465), (466, 1479), (480, 1080)], 'a': ((440, 1100), (400, 712)), 'b': ((415, 1340), (396, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((440, 1100), 38)]}, 'thighN': {'src': 'n_carte.png', 'poly': [(557, 840), (575, 1144), (679, 1138), (661, 834)], 'a': ((610, 850), (454, 520)), 'b': ((625, 1110), (460, 712)), 'ws': 1.0, 'caps': [((625, 1110), 47)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((610, 850), 52)]}, 'shinN': {'src': 'n_carte.png', 'poly': [(586, 1092), (576, 1423), (705, 1417), (662, 1088)], 'a': ((625, 1110), (460, 712)), 'b': ((635, 1310), (464, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((625, 1110), 38)]}}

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
TITLE, TAG = "Bookie", "[STREET]"
