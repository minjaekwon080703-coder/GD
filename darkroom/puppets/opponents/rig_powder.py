"""Rig for the powder man (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "powder"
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

PIECES = {'head': {'src': 'n_miner.png', 'poly': [(500, 335), (590, 290), (620, 200), (700, 80), (850, 0), (1000, 0), (1150, 100), (1230, 250), (1250, 400), (1180, 560), (1080, 760), (950, 930), (820, 945), (700, 900), (640, 780), (610, 600), (575, 480), (585, 420), (560, 390)], 'a': ((880, 940), (428, 264)), 'b': ((880, 0), (430, 98)), 'flip': False, 'border': True, 'smooth': (9, 2.6), 'clahe': 1.5, 'ink': (0.34, 0.26, 0.2), 'clean': [((880, 940), 60)]}, 'torso': {'src': 't_smith.png', 'poly': [(960, 560), (880, 600), (860, 780), (900, 1000), (870, 1120), (850, 1560), (1480, 1560), (1440, 1100), (1420, 800), (1460, 600), (1370, 540)], 'a': ((1160, 580), (428, 264)), 'b': ((1160, 1130), (428, 505)), 'ws': 0.8, 'flip': False, 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'clean': [((1160, 580), 60)], 'inpaint': [[(1010, 470), (1330, 470), (1325, 690), (1160, 705), (1025, 690)]]}, 'upperF': {'src': 'n_beard.png', 'poly': [(184, 491), (333, 1062), (536, 1009), (387, 438)], 'a': ((300, 520), (352, 330)), 'b': ((420, 980), (342, 470)), 'ws': 1.0, 'caps': [((300, 520), 100), ((420, 980), 94)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'foreF': {'src': 'n_beard.png', 'poly': [(398, 1053), (832, 985), (812, 862), (378, 930)], 'a': ((430, 985), (342, 470)), 'b': ((780, 930), (338, 606)), 'ws': 1.0, 'caps': [((430, 985), 59), ((780, 930), 56)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False, 'flip': True}, 'upperN': {'src': 'n_beard.png', 'poly': [(184, 491), (333, 1062), (536, 1009), (387, 438)], 'a': ((300, 520), (502, 330)), 'b': ((420, 980), (510, 470)), 'ws': 1.0, 'caps': [((300, 520), 100), ((420, 980), 94)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False, 'flip': True}, 'foreN': {'src': 'n_beard.png', 'poly': [(398, 1053), (832, 985), (812, 862), (378, 930)], 'a': ((430, 985), (510, 470)), 'b': ((780, 930), (508, 606)), 'ws': 1.0, 'caps': [((430, 985), 59), ((780, 930), 56)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistF': {'src': 'n_beard.png', 'poly': [(791, 991), (918, 968), (895, 846), (769, 869)], 'a': ((780, 930), (338, 606)), 'b': ((890, 910), (338, 666)), 'ws': 1.0, 'caps': [((780, 930), 59)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistN': {'src': 'n_stick.png', 'poly': [(220, 640), (1190, 130), (1480, 120), (1480, 160), (1330, 260), (1320, 380), (760, 680), (760, 900), (330, 900)], 'a': ((520, 640), (502, 632)), 'b': ((1200, 240), (434, 544)), 'ws': 1.0, 'flip': False, 'border': True, 'smooth': (5, 1.4), 'ink': (0.3, 0.3, 0.25)}, 'swingN': {'src': 'n_beard.png', 'poly': [(791, 991), (918, 968), (895, 846), (769, 869)], 'a': ((780, 930), (508, 606)), 'b': ((890, 910), (508, 666)), 'ws': 1.0, 'caps': [((780, 930), 59)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'openN': {'src': 'n_beard.png', 'poly': [(791, 991), (918, 968), (895, 846), (769, 869)], 'a': ((780, 930), (508, 606)), 'b': ((890, 910), (508, 666)), 'ws': 1.0, 'caps': [((780, 930), 59)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'thighF': {'src': 'u_crossarms.png', 'poly': [(483, 1068), (530, 1559), (719, 1541), (673, 1050)], 'a': ((580, 1080), (404, 520)), 'b': ((620, 1500), (400, 712)), 'ws': 1.0, 'caps': [((620, 1500), 86)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((580, 1080), 95)]}, 'shinF': {'src': 'u_crossarms.png', 'poly': [(540, 1474), (572, 2014), (824, 1974), (688, 1450)], 'a': ((620, 1500), (400, 712)), 'b': ((680, 1880), (396, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((620, 1500), 75)]}, 'thighN': {'src': 'u_crossarms.png', 'poly': [(663, 1070), (722, 1562), (910, 1539), (852, 1048)], 'a': ((760, 1080), (454, 520)), 'b': ((810, 1500), (460, 712)), 'ws': 1.0, 'caps': [((810, 1500), 86)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((760, 1080), 95)]}, 'shinN': {'src': 'u_crossarms.png', 'poly': [(730, 1461), (761, 2140), (1015, 2108), (878, 1443)], 'a': ((810, 1500), (460, 712)), 'b': ((870, 1980), (464, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'clean': [((810, 1500), 75)]}}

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
TITLE, TAG = "Powder man", "[STREET]"
