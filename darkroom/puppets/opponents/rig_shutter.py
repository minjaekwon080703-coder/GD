"""Rig for the shutterbug (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py. Faces left, so his near arm and leg are on the
viewer's right and sit in front; the far arm sits behind the torso. Board 800 x 960, photo coordinates per piece."""
NAME = "shutter"
SEED = 11
LIGHT_X = 1          # key light from the upper right, as on Kessler's board
CREASE_CHANCE = 0.45
W, H = 800, 960

ROOT = (430, 930)
N = (428, 264)
WAIST = (428, 505)
FS, FE, FW = (326, 330), (316, 444), (318, 552)      # far arm (viewer's left, behind)
NS, NE, NW = (510, 326), (522, 470), (520, 608)      # near arm (viewer's right, in front)
FH, FK, FA = (402, 520), (398, 712), (394, 870)
NH, NK, NA = (456, 520), (462, 712), (468, 870)

PIECES = {
    # head: a 1930s tenant farmer's portrait (FSA), flipped to face left; the brim's shadow is printed over the eyes
    "head": dict(src="sh_head.png", flip=True,
                 poly=[(35, 470), (60, 380), (140, 300), (150, 120), (240, 20), (470, 10), (620, 150), (690, 240), (825, 250), (800, 300),
                       (700, 340), (720, 420), (700, 520), (715, 560), (710, 700), (690, 800), (600, 850), (450, 870), (300, 870),
                       (240, 760), (200, 600), (150, 540), (60, 540)],
                 a=((420, 860), N), b=((350, 15), (434, 112)), border=True, smooth=(9, 2.6), clahe=1.5,
                 ink=(0.34, 0.26, 0.2), clean=[((420, 860), 80)]),
    # coat and waistcoat: a 1910s press photographer's studio portrait (Harris & Ewing)
    "torso": dict(src="sh_top.png",
                  poly=[(360, 470), (420, 340), (470, 310), (560, 390), (640, 370), (760, 400), (800, 450), (805, 580), (620, 610), (580, 800), (470, 850), (400, 880), (360, 1060), (360, 1204), (190, 1204), (200, 1040), (330, 1020), (360, 720)],
                  a=((560, 390), N), b=((500, 1000), WAIST), ws=0.85, smooth=(11, 3.2),
                  ink=(0.3, 0.26, 0.22), clean=[((560, 390), 70)]),
    # his far arm and the hand steadying the camera, same photo
    "upperF": dict(src="sh_top.png",
                   poly=[(50, 560), (120, 420), (250, 380), (330, 450), (340, 700), (300, 780), (120, 790), (45, 700)],
                   a=((190, 470), FS), b=((190, 750), FE), ws=0.72, caps=[((190, 470), 90), ((190, 750), 70)], smooth=(11, 3.2),
                   ink=(0.3, 0.26, 0.22)),
    "foreF": dict(src="sh_top.png",
                  poly=[(60, 720), (310, 710), (330, 880), (260, 960), (120, 990), (70, 880)],
                  a=((190, 750), FE), b=((290, 930), FW), ws=0.8, caps=[((190, 750), 70), ((290, 930), 50)], smooth=(11, 3.2),
                  ink=(0.3, 0.26, 0.22)),
    "fistF": dict(src="sh_top.png",
                  poly=[(230, 870), (320, 860), (400, 890), (412, 960), (380, 1012), (300, 1022), (240, 985)],
                  a=((265, 925), FW), b=((400, 955), (FW[0] - 4, FW[1] + 60)), caps=[((265, 925), 40)], border=True, smooth=(7, 2.0),
                  ink=(0.3, 0.26, 0.22)),
    # the near arm: a 1940s double-breasted sleeve and bare hand (a Dutch governor's street portrait)
    "upperN": dict(src="sh_arm.png",
                   poly=[(150, 130), (260, 140), (320, 300), (330, 520), (300, 560), (190, 560), (180, 300)],
                   a=((250, 200), NS), b=((262, 530), NE), ws=1.35, caps=[((250, 200), 70), ((262, 530), 62)], smooth=(11, 3.2),
                   ink=(0.36, 0.26, 0.2)),
    "foreN": dict(src="sh_arm.png",
                  poly=[(185, 500), (320, 500), (335, 700), (330, 950), (190, 960), (185, 700)],
                  a=((262, 530), NE), b=((255, 945), NW), ws=1.35, caps=[((262, 530), 62), ((255, 945), 52)], smooth=(11, 3.2),
                  ink=(0.36, 0.26, 0.2)),
    "swingN": dict(src="sh_arm.png",
                   poly=[(170, 930), (300, 930), (302, 1000), (272, 1052), (190, 1062), (170, 1000)],
                   a=((240, 945), NW), b=((232, 1055), (520, 650)), caps=[((240, 945), 45)], border=True, smooth=(7, 2.0),
                   ink=(0.3, 0.26, 0.22)),
    # the plate camera itself (same Harris & Ewing photo), carried in the near hand; raised for the flash
    "fistN": dict(src="sh_top.png",
                  poly=[(560, 640), (620, 600), (780, 580), (880, 570), (905, 620), (900, 880), (975, 910), (975, 1204), (360, 1204), (360, 1060), (380, 880), (470, 850), (560, 820)],
                  a=((700, 600), NW), b=((700, 1204), (526, 745)), border=True, smooth=(7, 2.2),
                  ink=(0.3, 0.26, 0.22)),
    "openN": dict(src="sh_top.png",
                  poly=[(560, 640), (620, 600), (780, 580), (880, 570), (905, 620), (900, 880), (975, 910), (975, 1204), (360, 1204), (360, 1060), (380, 880), (470, 850), (560, 820)],
                  a=((700, 600), NW), b=((700, 1204), (526, 745)), border=True, smooth=(7, 2.2),
                  ink=(0.3, 0.26, 0.22)),
    # trousers and shoes, same photographer (lower half of the plate)
    "thighF": dict(src="sh_legs.png",
                   poly=[(160, 215), (320, 215), (345, 260), (338, 330), (165, 330), (150, 250)],
                   a=((245, 225), (402, 596)), b=((245, 311), FK), caps=[((245, 311), 60)], smooth=(11, 3.2),
                   ink=(0.36, 0.26, 0.2)),
    "shinF": dict(src="sh_legs.png",
                  poly=[(150, 290), (340, 290), (335, 480), (320, 600), (320, 640), (312, 702), (240, 714), (185, 702), (190, 640), (160, 520)],
                  a=((245, 311), FK), b=((250, 637), FA), clean=[((245, 300), 60)], smooth=(11, 3.2),
                  ink=(0.4, 0.24, 0.18)),
    "thighN": dict(src="sh_legs.png",
                   poly=[(440, 215), (620, 215), (650, 260), (650, 330), (440, 330), (430, 240)],
                   a=((530, 225), (456, 596)), b=((545, 311), NK), caps=[((545, 311), 60)], smooth=(11, 3.2),
                   ink=(0.36, 0.26, 0.2)),
    "shinN": dict(src="sh_legs.png",
                  poly=[(440, 290), (650, 290), (660, 450), (665, 600), (690, 640), (760, 670), (760, 712), (640, 722), (560, 702),
                        (560, 640), (470, 480)],
                  a=((545, 311), NK), b=((590, 637), NA), clean=[((545, 300), 60)], smooth=(11, 3.2),
                  ink=(0.4, 0.24, 0.18)),
}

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
TITLE, TAG = "Shutterbug", "[STREET]"
