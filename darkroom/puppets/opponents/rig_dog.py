"""Rig for the dog man's dog (Dec 22, 2026): one free photo (sources in SOURCES.md), cut at the hips, shoulders and neck. Faces left."""
NAME = "dog"
SEED = 23
LIGHT_X = 1
CREASE_CHANCE = 0.45
W, H = 800, 960
K = 0.47


def M(x, y):  # photo point (faces right) -> board point (faces left)
    return (430 + (1700 - x - 890) * K, 930 - (1042 - y) * K)


ROOT = (430, 930)
N = M(985, 350)
WAIST = M(520, 480)            # the body pivots over his hind legs
FS, NS = M(1010, 610), M(925, 610)
FH, NH = M(625, 560), M(490, 540)
FK, NK = M(570, 790), M(400, 800)


def piece(poly, a, b, caps=(), border=False, **kw):
    return dict(src="n_dog.png", poly=poly, a=(a, M(*a)), b=(b, M(*b)), flip=True, caps=list(caps), smooth=(7, 2.0),
                ink=(0.36, 0.26, 0.2), border=border, clahe=1.6, **kw)


PIECES = {
    "hindF": piece([(560, 520), (690, 520), (680, 650), (610, 800), (600, 860), (690, 930), (660, 965), (600, 960), (560, 850), (545, 790), (590, 700)], (625, 560), (620, 930)),
    "foreF": piece([(960, 560), (1080, 540), (1050, 700), (1020, 900), (1100, 990), (1080, 1025), (1000, 1015), (980, 900), (960, 700)], (1010, 610), (1010, 980), [((1010, 610), 48)]),
    "hindN": piece([(440, 480), (560, 470), (590, 560), (530, 660), (450, 760), (420, 880), (445, 985), (370, 985), (375, 830), (440, 680)], (490, 540), (400, 960), [((500, 530), 62)]),
    "torso": piece([(480, 480), (530, 400), (650, 375), (800, 370), (900, 325), (930, 290), (1050, 300), (1085, 480), (1090, 540), (1040, 640), (930, 690), (830, 675), (700, 620), (600, 580), (520, 600), (455, 610), (445, 540)], (520, 480), (1000, 480)),
    "foreN": piece([(870, 560), (980, 560), (965, 700), (945, 900), (1000, 1030), (975, 1055), (905, 1045), (890, 900), (885, 700)], (925, 610), (925, 1000), [((925, 610), 54)]),
    "head": piece([(960, 20), (1010, 20), (1060, 100), (1075, 60), (1100, 60), (1110, 120), (1160, 150), (1250, 220), (1230, 280), (1180, 310), (1110, 300), (1080, 340), (1070, 400), (900, 400), (930, 250), (970, 150)], (985, 350), (1200, 240), border=True),
}
ORDER = ["hindF", "foreF", "hindN", "torso", "foreN", "head"]
GROUPS = {"root": (None, ROOT), "legF": ("root", FH), "legN": ("root", NH), "torso": ("root", WAIST),
          "fu": ("torso", FS), "nu": ("torso", NS), "head": ("torso", N)}
PIECE_GROUP = {"hindF": "legF", "hindN": "legN", "torso": "torso", "foreF": "fu", "foreN": "nu", "head": "head"}
HANDS = {}
STAND = {"legF": 0, "legN": 0, "torso": 0, "fu": 0, "nu": 0, "head": 0}
LOW = {**STAND, "torso": -5, "head": -14, "fu": 14, "nu": 10, "legF": -6, "legN": -8}
SWING = {**STAND, "torso": 17, "head": -4, "fu": 42, "nu": 26, "legF": -16, "legN": -20}
HIT = {**STAND, "torso": 8, "head": 22, "fu": -12, "nu": -18, "legF": 8, "legN": 10}
HALF = {**STAND, "torso": 3, "head": 8}
REACH = SWING
TREE = ("root", [("legF", ["hindF"]), ("legN", ["hindN"]), ("torso", [("fu", ["foreF"]), "torso", ("nu", ["foreN"]), ("head", ["head"])])])
JOINTS_SKIP = ("root", "torso", "head")
BRAD_IN_PARENT = ()
CLASSES = {}
IDLE = {
    "root": ([("0%,100%", 0, "0 0"), ("50%", 0, "0 1px")], "1.6s", "0s"),
    "torso": ([("0%,100%", 0, None), ("50%", 0.8, None)], "1.6s", "0s"),
    "head": ([("0%,100%", 0, None), ("40%", -5, None), ("55%", -4, None), ("70%", 2, None)], "3.4s", "-.6s"),
}
MOVES = {
    "swing": ([("0%", STAND), ("28%", LOW), ("46%,58%", SWING), ("100%", STAND)],
              [("0%", "0 0"), ("28%", "12px 0"), ("46%,58%", "-46px -26px"), ("100%", "0 0")], ".9s", "cubic-bezier(.3,.6,.3,1)"),
    "grab": ([("0%", STAND), ("28%", LOW), ("46%,58%", SWING), ("100%", STAND)],
             [("0%", "0 0"), ("28%", "12px 0"), ("46%,58%", "-46px -26px"), ("100%", "0 0")], ".9s", "cubic-bezier(.3,.6,.3,1)"),
    "hit": ([("0%", STAND), ("18%", HIT), ("50%", HALF), ("100%", STAND)],
            [("0%", "0 0"), ("18%", "30px 0"), ("50%", "8px 0"), ("100%", "0 0")], ".9s", "cubic-bezier(.2,.7,.3,1)"),
}
EXTRA_CSS = ""
BUTTONS = [("BITE", "swing", 960), ("LUNGE", "grab", 960), ("TAKE A HIT", "hit", 960)]
TITLE, TAG = "His dog", "[STREET]"
