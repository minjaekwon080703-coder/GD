from auto import N, WAIST
"""Rig for the vice sergeant (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "vice"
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

PIECES = {'head': {'src': 'h_vice.png', 'poly': [(145, 160), (160, 130), (230, 108), (310, 140), (300, 190), (300, 250), (275, 300), (240, 322), (200, 312), (175, 260), (170, 200), (150, 190)], 'a': ((235, 325), (428, 264)), 'b': ((230, 110), (430, 98)), 'flip': False, 'border': True, 'smooth': (9, 2.6), 'clahe': 1.5, 'ink': (0.34, 0.26, 0.2), 'clean': [((235, 325), 60)]}, 'torso': {'src': 'x_cop2.png', 'poly': [(150, 285), (250, 275), (320, 300), (335, 420), (340, 590), (370, 720), (100, 725), (130, 600), (150, 420)], 'a': ((215, 282), (428, 264)), 'b': ((215, 500), (428, 505)), 'ws': 1.0, 'flip': False, 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'clean': [((215, 282), 60)]}, 'upperF': {'src': 'x_cop.png', 'poly': [(49, 323), (9, 590), (88, 602), (128, 335)], 'a': ((85, 355), (352, 330)), 'b': ((52, 570), (342, 470)), 'ws': 1.0, 'caps': [((85, 355), 38), ((52, 570), 36)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'foreF': {'src': 'x_cop.png', 'poly': [(18, 546), (22, 804), (90, 802), (86, 544)], 'a': ((52, 570), (342, 470)), 'b': ((56, 778), (338, 606)), 'ws': 1.0, 'caps': [((52, 570), 32), ((56, 778), 31)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistF': {'src': 'x_cop.png', 'poly': [(24, 780), (31, 842), (95, 835), (88, 772)], 'a': ((56, 776), (338, 606)), 'b': ((62, 830), (338, 666)), 'ws': 1.0, 'caps': [((56, 776), 30)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'upperN': {'src': 'x_cop.png', 'poly': [(335, 337), (374, 591), (453, 578), (414, 324)], 'a': ((378, 355), (502, 330)), 'b': ((410, 560), (510, 470)), 'ws': 1.0, 'caps': [((378, 355), 38), ((410, 560), 36)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'foreN': {'src': 'x_cop.png', 'poly': [(377, 533), (365, 791), (433, 795), (445, 537)], 'a': ((410, 560), (510, 470)), 'b': ((400, 768), (508, 606)), 'ws': 1.0, 'caps': [((410, 560), 32), ((400, 768), 31)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'fistN': {'src': 'x_cop.png', 'poly': [(368, 762), (361, 825), (425, 832), (432, 770)], 'a': ((400, 766), (508, 606)), 'b': ((394, 820), (508, 666)), 'ws': 1.0, 'caps': [((400, 766), 30)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'openN': {'src': 'x_cop.png', 'poly': [(368, 762), (361, 825), (425, 832), (432, 770)], 'a': ((400, 766), (508, 606)), 'b': ((394, 820), (508, 666)), 'ws': 1.0, 'caps': [((400, 766), 30)], 'smooth': (11, 3.2), 'ink': (0.3, 0.26, 0.22), 'border': False}, 'swingN': {'src': 'p_stick.png', 'poly': [(40, 20), (500, 20), (500, 75), (40, 75)], 'a': ((70, 45), (508, 606)), 'b': ((480, 45), (520, 860)), 'ws': 1.6, 'border': True, 'smooth': (5, 1.4), 'ink': (0.5, 0.24, 0.14)}, 'thighF': {'src': 'x_cop2.png', 'poly': [(245, 701), (253, 847), (333, 843), (325, 697)], 'a': ((285, 705), (404, 520)), 'b': ((292, 830), (400, 712)), 'ws': 1.0, 'caps': [((292, 830), 36)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'flip': True, 'clean': [((285, 705), 40)]}, 'shinF': {'src': 'x_cop2.png', 'poly': [(257, 822), (251, 992), (366, 980), (325, 814)], 'a': ((292, 830), (400, 712)), 'b': ((305, 950), (396, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'flip': True, 'clean': [((292, 830), 34)]}, 'thighN': {'src': 'x_cop2.png', 'poly': [(150, 697), (146, 844), (225, 846), (230, 700)], 'a': ((190, 705), (454, 520)), 'b': ((186, 830), (460, 712)), 'ws': 1.0, 'caps': [((186, 830), 36)], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'flip': True, 'clean': [((190, 705), 40)]}, 'shinN': {'src': 'x_cop2.png', 'poly': [(151, 821), (147, 1005), (262, 993), (218, 813)], 'a': ((186, 830), (460, 712)), 'b': ((200, 960), (464, 870)), 'ws': 1.0, 'caps': [], 'smooth': (11, 3.2), 'ink': (0.34, 0.24, 0.2), 'border': False, 'flip': True, 'clean': [((186, 830), 34)]}}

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
TITLE, TAG = "Vice sergeant", "[STREET]"
