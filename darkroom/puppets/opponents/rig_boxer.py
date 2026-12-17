"""Rig for the washed-up boxer (street pool). A collage from four public-domain photos (sources in SOURCES.md). Faces left, so his near arm and leg are on the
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
    # head: a 1930s street portrait (FSA, Washington D.C.), already facing left; the hat brim's shadow is printed
    # over the eyes and upper cheek, so only the nose, moustache and jaw catch the light
    "head": dict(src="b_head.png",
                 poly=[(150, 170), (330, 150), (560, 85), (700, 95), (860, 230), (890, 400), (860, 560), (905, 735), (780, 720),
                       (740, 760), (720, 880), (560, 940), (430, 945), (330, 900), (260, 870), (215, 810), (200, 780), (205, 730),
                       (185, 650), (190, 600), (215, 540), (220, 470), (150, 400), (145, 300)],
                 a=((560, 930), N), b=((640, 90), (438, 112)), border=True, smooth=(9, 2.6), clahe=1.5,
                 ink=(0.34, 0.26, 0.2), clean=[((560, 930), 90)]),
    # chest and satin trunks: a 1940s welterweight's studio portrait; his own guard glove is painted out of the chest
    "torso": dict(src="b_torso.png",
                  inpaint=[[(530, 880), (680, 870), (690, 1070), (530, 1075)], [(270, 340), (330, 290), (430, 285), (520, 330), (545, 430), (530, 530), (460, 530), (380, 490),
                            (290, 480), (265, 400)]],
                  poly=[(165, 175), (250, 150), (360, 165), (440, 225), (480, 300), (500, 420), (520, 540), (545, 640),
                        (560, 765), (500, 790), (330, 800), (110, 760), (110, 730),
                        (70, 640), (30, 590), (40, 460), (120, 400), (165, 300)],
                  a=((230, 190), N), b=((330, 690), WAIST), ws=0.7,
                 smooth=(11, 3.2),
                  ink=(0.3, 0.24, 0.22), clean=[((230, 190), 80)]),
    "trunkF": dict(src="b_torso.png",
                   inpaint=[[(530, 880), (680, 870), (690, 1070), (530, 1075)]],
                   poly=[(100, 720), (300, 745), (420, 770), (410, 1100), (330, 1225), (100, 1245), (88, 1000)],
                   a=((260, 760), (404, 512)), b=((220, 1230), (398, 650)), ws=1.1,
                 smooth=(11, 3.2),
                   ink=(0.14, 0.2, 0.26), clean=[((250, 960), 90)]),
    "trunkN": dict(src="b_torso.png",
                   inpaint=[[(530, 880), (680, 870), (690, 1070), (530, 1075)]],
                   poly=[(400, 770), (520, 690), (600, 620), (660, 730), (700, 880), (722, 1060), (722, 1188), (520, 1182), (430, 1100)],
                   a=((560, 740), (458, 512)), b=((620, 1185), (462, 650)), ws=1.1,
                 smooth=(11, 3.2),
                   ink=(0.14, 0.2, 0.26), clean=[((560, 980), 90)]),
    # the punching arm and its glove: a 1930s heavyweight's straight right, flipped to punch left
    "upperN": dict(src="b_armN.png", flip=True,
                   poly=[(60, 130), (230, 160), (330, 230), (520, 265), (560, 330), (520, 430), (330, 440), (160, 420), (60, 350)],
                   a=((150, 280), NS), b=((520, 360), NE), ws=0.9, caps=[((150, 280), 120), ((520, 360), 80)],
                 smooth=(11, 3.2),
                   ink=(0.3, 0.24, 0.22)),
    "foreN": dict(src="b_armN.png", flip=True,
                  poly=[(500, 270), (700, 245), (900, 225), (1010, 205), (1030, 330), (900, 360), (700, 420), (530, 445), (490, 360)],
                  a=((520, 360), NE), b=((1010, 285), NW), ws=1.0, caps=[((520, 360), 80), ((1010, 285), 60)],
                 smooth=(11, 3.2),
                  ink=(0.3, 0.24, 0.22)),
    "swingN": dict(src="b_armN.png", flip=True,
                   poly=[(1000, 150), (1060, 140), (1200, 60), (1290, 58), (1333, 120), (1333, 300), (1230, 338), (1080, 352), (1010, 330)],
                   a=((1020, 262), NW), b=((1300, 190), (520, 718)), ws=0.85, caps=[((1020, 262), 50)], border=True,
                 smooth=(11, 3.2),
                   ink=(0.5, 0.24, 0.14)),
    "fistN": dict(src="b_armN.png", flip=True,
                  poly=[(1000, 150), (1060, 140), (1200, 60), (1290, 58), (1333, 120), (1333, 300), (1230, 338), (1080, 352), (1010, 330)],
                  a=((1020, 262), NW), b=((1300, 190), (520, 718)), ws=0.85, caps=[((1020, 262), 50)], border=True,
                 smooth=(11, 3.2),
                  ink=(0.5, 0.24, 0.14)),
    "openN": dict(src="b_armF.png",
                  poly=[(500, 350), (600, 220), (700, 170), (800, 165), (880, 220), (905, 350), (880, 460), (800, 520), (700, 570),
                        (620, 560), (540, 470)],
                  a=((580, 520), NW), b=((800, 180), (520, 715)), caps=[((580, 520), 50)], border=True,
                 smooth=(11, 3.2),
                  ink=(0.5, 0.24, 0.14)),
    # the far arm: the same heavyweight's left, curled in guard at his chest (a second photo of him)
    "upperF": dict(src="b_armF.png",
                   poly=[(0, 120), (100, 40), (240, 110), (300, 350), (330, 600), (300, 780), (220, 860), (100, 800), (30, 600), (0, 400)],
                   a=((130, 180), FS), b=((220, 780), FE), ws=1.05, caps=[((130, 180), 110), ((220, 780), 80)],
                 smooth=(11, 3.2),
                   ink=(0.34, 0.24, 0.2)),
    "foreF": dict(src="b_armF.png",
                  poly=[(170, 700), (330, 600), (470, 470), (560, 440), (640, 560), (560, 640), (400, 750), (260, 860), (170, 850)],
                  a=((220, 780), FE), b=((560, 520), FW), ws=1.05, caps=[((220, 780), 80), ((560, 520), 60)],
                 smooth=(11, 3.2),
                  ink=(0.34, 0.24, 0.2)),
    "fistF": dict(src="b_armF.png",
                  poly=[(500, 350), (600, 220), (700, 170), (800, 165), (880, 220), (905, 350), (880, 460), (800, 520), (700, 570),
                        (620, 560), (540, 470)],
                  a=((580, 520), FW), b=((800, 180), (304, 690)), caps=[((580, 520), 50)], border=True,
                 smooth=(11, 3.2),
                  ink=(0.55, 0.22, 0.12)),
    # bare legs and laced ring boots: a 1900s heavyweight (Bain News Service), flipped so the near boot points left
    "thighF": dict(src="b_legs.png", flip=True,
                   poly=[(450, 255), (625, 245), (640, 420), (625, 520), (550, 565), (520, 430), (470, 320)],
                   a=((545, 255), (400, 578)), b=((580, 520), FK), ws=1.1, caps=[((580, 520), 50)],
                 smooth=(11, 3.2),
                   ink=(0.3, 0.24, 0.22)),
    "shinF": dict(src="b_legs.png", flip=True,
                  poly=[(525, 480), (635, 480), (630, 620), (615, 700), (635, 830), (650, 880), (745, 960), (745, 995), (640, 990),
                        (545, 960), (550, 840), (540, 700), (525, 600)],
                  a=((580, 520), FK), b=((590, 850), FA), ws=1.05, clean=[((580, 510), 50)],
                 smooth=(11, 3.2),
                  ink=(0.36, 0.22, 0.2)),
    "thighN": dict(src="b_legs.png", flip=True,
                   poly=[(255, 235), (420, 250), (400, 380), (330, 500), (300, 560), (220, 540), (240, 420)],
                   a=((340, 250), (456, 578)), b=((270, 520), NK), ws=1.1, caps=[((270, 520), 50)],
                 smooth=(11, 3.2),
                   ink=(0.3, 0.24, 0.22)),
    "shinN": dict(src="b_legs.png", flip=True,
                  poly=[(220, 500), (320, 520), (290, 640), (220, 740), (200, 790), (205, 900), (180, 945), (95, 940), (90, 890),
                        (125, 800), (135, 740), (170, 640)],
                  a=((270, 525), NK), b=((165, 790), NA), ws=1.05, clean=[((270, 515), 50)],
                 smooth=(11, 3.2),
                  ink=(0.36, 0.22, 0.2)),
}
# draw order, back to front (the board nests groups in this order too)
ORDER = ["thighF", "shinF", "trunkF", "thighN", "shinN", "trunkN", "upperF", "foreF", "fistF", "torso", "head",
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
PIECE_GROUP = {"thighF": "legF", "shinF": "shinF", "thighN": "legN", "shinN": "shinN", "torso": "torso", "head": "head", "trunkF": "legF", "trunkN": "legN",
               "upperF": "fu", "foreF": "ff", "fistF": "fh", "upperN": "nu", "foreN": "nf",
               "fistN": "nh", "swingN": "nh", "openN": "nh"}
HANDS = {"nh": ["fistN", "swingN", "openN"]}   # hand swaps: the first one shows at rest

# poses: degrees from rest; positive turns clockwise, so a hanging arm swings forward (to his front, the left)
STAND = {"legF": 4, "shinF": -2, "legN": -6, "shinN": 3, "fu": 34, "ff": 96, "fh": -18, "nu": 18, "nf": 124, "nh": -30, "head": 0}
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
TREE = ("root", [("legF", ["thighF", ("shinF", ["shinF"]), "trunkF"]), ("legN", ["thighN", ("shinN", ["shinN"]), "trunkN"]),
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
TITLE, TAG = "Washed-up boxer", "[STREET]"
