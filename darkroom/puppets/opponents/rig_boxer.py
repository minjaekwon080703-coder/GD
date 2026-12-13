"""Rig for the washed-up boxer (street pool). A collage from five public-domain photos (sources in SOURCES.md). Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "boxer"
SEED = 23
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
    # an old pro's broken-nosed head (1930s press photo), flipped to face left; a cap from a 1930s miner's portrait
    # sits low over it, and the brim's shadow swallows the eyes
    "head": dict(src="b_head.png", flip=True,
                 poly=[(40, 150), (90, 100), (200, 70), (330, 80), (420, 140), (450, 230), (480, 340), (455, 420), (445, 520),
                       (430, 600), (400, 665), (200, 665), (110, 560), (60, 420), (40, 300)],
                 a=((300, 650), N), b=((250, 75), (432, 72)), shade=(0.45, 0.3), border=True, smooth=(5, 1.4), clahe=2.0,
                 ink=(0.42, 0.22, 0.2), clean=[((300, 650), 70)]),
    "cap": dict(src="b_cap.png", flip=True,
                poly=[(45, 200), (70, 150), (150, 95), (290, 35), (330, 8), (560, 2), (690, 45), (745, 120), (765, 200),
                      (745, 265), (712, 250), (690, 165), (600, 132), (420, 122), (240, 175), (160, 230), (110, 300), (80, 380), (50, 340)],
                 a=((765, 215), (350, 160)), b=((45, 240), (500, 170)), ws=1.9, border=True, smooth=(5, 1.4),
                 ink=(0.27, 0.24, 0.2)),
    # a 1910s middleweight's dark singlet, flipped
    "torso": dict(src="b_torso.png", flip=True,
                  poly=[(345, 70), (390, 70), (440, 135), (470, 200), (455, 330), (420, 400), (405, 455), (320, 455), (300, 420),
                        (260, 395), (240, 330), (260, 250), (300, 190), (330, 120)],
                  a=((420, 95), N), b=((370, 450), WAIST), ws=1.05,
                  ink=(0.22, 0.24, 0.2), clean=[((420, 80), 90)]),
    # the punching arm and glove: a 1930s heavyweight's straight right, flipped
    "upperN": dict(src="b_armN.png", flip=True,
                   poly=[(40, 115), (150, 100), (250, 150), (340, 175), (345, 285), (250, 298), (120, 290), (40, 255)],
                   a=((90, 190), NS), b=((335, 235), NE), ws=1.0, caps=[((90, 190), 72), ((335, 235), 58)],
                   ink=(0.22, 0.24, 0.2)),
    "foreN": dict(src="b_armN.png", flip=True,
                  poly=[(320, 160), (450, 162), (560, 150), (660, 128), (668, 232), (560, 252), (450, 290), (330, 300)],
                  a=((335, 235), NE), b=((660, 182), NW), ws=1.0, caps=[((335, 235), 58), ((660, 182), 46)],
                  ink=(0.22, 0.24, 0.2)),
    "swingN": dict(src="b_armN.png", flip=True,
                   poly=[(645, 100), (690, 90), (760, 40), (830, 32), (862, 80), (862, 200), (800, 218), (720, 228), (660, 215)],
                   a=((662, 170), NW), b=((852, 125), (520, 700)), caps=[((662, 170), 40)], border=True,
                   ink=(0.33, 0.24, 0.2)),
    # the guard glove (same fighter's other hand, curled at his chest), used at rest and in the clinch
    "fistN": dict(src="b_armF.png", flip=True,
                  poly=[(320, 250), (380, 180), (440, 120), (520, 105), (578, 150), (582, 262), (540, 332), (470, 362), (400, 352)],
                  a=((395, 330), NW), b=((520, 140), (520, 700)), caps=[((395, 330), 44)], border=True,
                  ink=(0.33, 0.24, 0.2)),
    "openN": dict(src="b_armF.png", flip=True,
                  poly=[(320, 250), (380, 180), (440, 120), (520, 105), (578, 150), (582, 262), (540, 332), (470, 362), (400, 352)],
                  a=((395, 330), NW), b=((540, 300), (470, 660)), caps=[((395, 330), 44)], border=True,
                  ink=(0.33, 0.24, 0.2)),
    "upperF": dict(src="b_armF.png", flip=True,
                   poly=[(0, 40), (120, 40), (200, 200), (222, 400), (200, 520), (110, 565), (40, 450), (0, 300)],
                   a=((80, 95), FS), b=((150, 510), FE), ws=1.0, caps=[((80, 95), 80), ((150, 510), 55)],
                   ink=(0.27, 0.24, 0.2)),
    "foreF": dict(src="b_armF.png", flip=True,
                  poly=[(110, 450), (260, 320), (340, 280), (410, 330), (400, 400), (300, 470), (200, 560), (110, 585)],
                  a=((150, 510), FE), b=((385, 335), FW), ws=1.0, caps=[((150, 510), 55), ((385, 335), 40)],
                  ink=(0.27, 0.24, 0.2)),
    "fistF": dict(src="b_armF.png", flip=True,
                  poly=[(320, 250), (380, 180), (440, 120), (520, 105), (578, 150), (582, 262), (540, 332), (470, 362), (400, 352)],
                  a=((395, 330), FW), b=((520, 140), (304, 700)), caps=[((395, 330), 44)], border=True,
                  ink=(0.22, 0.24, 0.2)),
    # legs: a 1900s heavyweight's trunks, bare legs and laced ring boots, flipped
    "thighF": dict(src="b_legs.png", flip=True,
                   poly=[(180, 45), (300, 55), (305, 180), (270, 260), (232, 372), (160, 372), (170, 250), (175, 140)],
                   a=((240, 110), FH), b=((195, 360), FK), ws=1.0, caps=[((195, 360), 38)],
                   ink=(0.33, 0.24, 0.2), clean=[((240, 60), 70)]),
    "shinF": dict(src="b_legs.png", flip=True,
                  poly=[(150, 330), (235, 340), (215, 450), (172, 520), (142, 580), (142, 660), (122, 672), (62, 662), (68, 600),
                        (90, 530), (110, 450)],
                  a=((195, 360), FK), b=((115, 548), FA), ws=1.0, clean=[((195, 350), 40)],
                  ink=(0.22, 0.24, 0.2)),
    "thighN": dict(src="b_legs.png", flip=True,
                   poly=[(310, 52), (442, 48), (446, 160), (446, 280), (440, 392), (372, 392), (350, 250), (320, 160)],
                   a=((385, 110), NH), b=((410, 380), NK), ws=1.0, caps=[((410, 380), 38)],
                   ink=(0.33, 0.24, 0.2), clean=[((385, 60), 70)]),
    "shinN": dict(src="b_legs.png", flip=True,
                  poly=[(370, 352), (446, 352), (446, 452), (442, 580), (452, 620), (502, 650), (528, 692), (502, 704), (395, 694),
                        (385, 600), (380, 480)],
                  a=((410, 380), NK), b=((415, 592), NA), ws=1.0, clean=[((410, 370), 40)],
                  ink=(0.22, 0.24, 0.2)),
}
# draw order, back to front (the board nests groups in this order too)
ORDER = ["thighF", "shinF", "thighN", "shinN", "upperF", "foreF", "fistF", "torso", "head", "cap",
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
PIECE_GROUP = {"thighF": "legF", "shinF": "shinF", "thighN": "legN", "shinN": "shinN", "torso": "torso", "head": "head", "cap": "head",
               "upperF": "fu", "foreF": "ff", "fistF": "fh", "upperN": "nu", "foreN": "nf",
               "fistN": "nh", "swingN": "nh", "openN": "nh"}
HANDS = {"nh": ["fistN", "swingN", "openN"]}   # hand swaps: the first one shows at rest

# poses: degrees from rest; positive turns clockwise, so a hanging arm swings forward (to his front, the left)
STAND = {"legF": 4, "shinF": -2, "legN": -6, "shinN": 3, "fu": 22, "ff": 112, "fh": -20, "nu": 18, "nf": 124, "nh": -30, "head": 0}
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
                 ("torso", [("fu", ["upperF", ("ff", ["foreF", ("fh", ["fistF"])])]), "torso", ("head", ["head", "cap"]),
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
TITLE, TAG = "Washed-up boxer", "[STREET]"
