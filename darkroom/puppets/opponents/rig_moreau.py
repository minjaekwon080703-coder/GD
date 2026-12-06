"""Rig for Felix Moreau, the forger (interrogation suspect). Faces left: near arm on the viewer's right, in front.
Shirtsleeves and a waistcoat, a white darkroom apron hinged at the waist and below the knee... at mid-thigh, round
wire glasses that catch the light so his eyes never show. Board 800 x 960."""
import math

NAME = "moreau"
SEED = 23
LIGHT_X = 1
CREASE_CHANCE = 0.45
W, H = 800, 960

ROOT = (420, 930)
N = (420, 264)
WAIST = (420, 470)
FS, FE, FW = (312, 309), (306, 440), (302, 575)      # far arm (viewer's left, behind)
NS, NE, NW = (528, 322), (534, 452), (530, 587)      # near arm (viewer's right, in front)
FH, FK, FA = (398, 470), (394, 676), (392, 860)
NH, NK, NA = (444, 470), (448, 676), (452, 860)
APRON = (420, 405)     # tied at the waist
HINGE = (420, 625)     # the apron's fold at mid-thigh

HEAD_A, HEAD_B = ((1555, 952), N), ((1560, 222), (418, 114))


def head_pt(p):
    """a point of the m_vest photo -> board, through the head's two-point fit"""
    (sa, ra), (sb, rb) = HEAD_A, HEAD_B
    ex, ey = sb[0] - sa[0], sb[1] - sa[1]; ux, uy = rb[0] - ra[0], rb[1] - ra[1]
    s = math.hypot(ux, uy) / math.hypot(ex, ey); th = math.atan2(uy, ux) - math.atan2(ey, ex)
    dx, dy = p[0] - sa[0], p[1] - sa[1]
    return (ra[0] + s * (dx * math.cos(th) - dy * math.sin(th)), ra[1] + s * (dx * math.sin(th) + dy * math.cos(th)))


EYE_L, EYE_R = head_pt((1398, 566)), head_pt((1598, 566))
BRIDGE = ((EYE_L[0] + EYE_R[0]) / 2, (EYE_L[1] + EYE_R[1]) / 2)

PIECES = {
    # the man in glasses and a waistcoat (#243141863); his own rectangular glasses painted out
    "head": dict(src="m_vest.png",
                 poly=[(1330, 330), (1380, 250), (1470, 212), (1580, 218), (1700, 258), (1790, 330), (1812, 420),
                       (1800, 520), (1822, 600), (1815, 700), (1780, 770), (1730, 782), (1690, 870), (1620, 928),
                       (1560, 950), (1460, 922), (1400, 862), (1350, 762), (1320, 640), (1305, 520), (1310, 420)],
                 inpaint=[[(1296, 516), (1692, 516), (1772, 533), (1778, 577), (1702, 577), (1694, 618), (1296, 618)]],
                 a=HEAD_A, b=HEAD_B, border=True, dots=False, clahe=2.0, smooth=(5, 1.6),
                 ink=(0.34, 0.24, 0.2), clean=[((1555, 952), 70)]),
    # round wire glasses from the man pinching his glasses (#289238439); the lenses print as glare
    "glasses": dict(src="m_glasses.png",
                    poly=[(1092, 438), (1208, 438), (1208, 472), (1092, 472)],
                    caps=[((1015, 495), 89), ((1288, 495), 91)],
                    a=((1015, 495), EYE_L), b=((1288, 495), EYE_R),
                    glare=[((1015, 495), 80), ((1288, 495), 82)], ink=(0.3, 0.1, 0.1),
                    clean=[((1015, 495), 95), ((1288, 495), 97)]),
    # waistcoat and patterned shirt (#243141863), the shirt to mid-chest
    "torso": dict(src="m_vest.png",
                  poly=[(1110, 1010), (1250, 962), (1400, 930), (1520, 960), (1700, 960), (1850, 1000), (2020, 1080),
                        (1962, 1250), (1946, 1571), (1085, 1571), (1080, 1300), (1070, 1100)],
                  a=((1530, 950), N), b=((1515, 1571), (420, 428)), ws=0.79, ink=(0.42, 0.2, 0.14),
                  clean=[((1530, 930), 150)]),
    "upperF": dict(src="m_vest.png",
                   poly=[(895, 1110), (975, 1040), (1085, 1060), (1092, 1300), (1085, 1571), (902, 1571), (892, 1300)],
                   a=((1000, 1125), FS), b=((992, 1560), FE), ws=0.78, caps=[((1000, 1125), 92)], ink=(0.5, 0.2, 0.14)),
    "upperN": dict(src="m_vest.png",
                   poly=[(1935, 1120), (2050, 1098), (2152, 1200), (2186, 1400), (2192, 1571), (1958, 1571), (1940, 1300)],
                   a=((2052, 1182), NS), b=((2076, 1560), NE), ws=0.78, caps=[((2052, 1182), 98)], ink=(0.38, 0.2, 0.16)),
    # the shirtsleeve on the phone arm (#262758837), cuff to elbow; used for both forearms
    "foreF": dict(src="m_phone.png",
                  poly=[(1062, 600), (1110, 560), (1200, 575), (1262, 600), (1332, 680), (1386, 780), (1386, 860),
                        (1340, 896), (1270, 882), (1200, 822), (1130, 742), (1080, 682)],
                  a=((1352, 852), FE), b=((1112, 604), FW), ws=0.6, caps=[((1352, 852), 62)], ink=(0.5, 0.22, 0.14)),
    "foreN": dict(src="m_phone.png",
                  poly=[(1062, 600), (1110, 560), (1200, 575), (1262, 600), (1332, 680), (1386, 780), (1386, 860),
                        (1340, 896), (1270, 882), (1200, 822), (1130, 742), (1080, 682)],
                  a=((1352, 852), NE), b=((1112, 604), NW), ws=0.62, caps=[((1352, 852), 62)], ink=(0.36, 0.22, 0.18)),
    # hands: the cigar hand (#262758837), the hand that pinches the glasses (#289238439)
    "cigarF": dict(src="m_phone.png",
                   poly=[(470, 840), (490, 800), (518, 758), (540, 738), (572, 758), (582, 800), (612, 830), (618, 900),
                         (602, 962), (572, 1004), (500, 1004), (470, 962), (464, 900)],
                   a=((545, 990), FW), b=((542, 748), (300, 642)), caps=[((545, 990), 40)], border=True,
                   ink=(0.42, 0.22, 0.16)),
    "pinchN": dict(src="m_glasses.png",
                   poly=[(1370, 470), (1430, 450), (1520, 455), (1600, 470), (1660, 500), (1700, 560), (1720, 640),
                         (1715, 760), (1680, 830), (1650, 880), (1640, 962), (1470, 972), (1420, 900), (1400, 800),
                         (1395, 700), (1400, 600), (1380, 540)],
                   a=((1555, 948), NW), b=((1392, 494), (528, 664)), caps=[((1555, 948), 70)], border=True,
                   ink=(0.36, 0.22, 0.18)),
    # the white apron (#224136108), cut in two at a hinge; no rim along the upper piece's bottom edge
    "apronL": dict(src="m_apron.png",
                   poly=[(526, 1250), (1040, 1250), (1076, 1450), (1112, 1602), (497, 1606), (510, 1450)],
                   a=((800, 1290), HINGE), b=((805, 1600), (421, 826)), ws=0.5, ink=(0.06, 0.12, 0.26), ink_poly=[(580, 945), (995, 945), (1112, 1602), (497, 1606)], light=False,
                   clean=[((800, 1250), 330)]),
    "apronU": dict(src="m_apron.png",
                   poly=[(580, 945), (995, 945), (1012, 1100), (1042, 1318), (522, 1318), (545, 1100)],
                   a=((790, 950), APRON), b=((800, 1290), HINGE), ws=0.5, ink=(0.06, 0.12, 0.26), ink_poly=[(580, 945), (995, 945), (1112, 1602), (497, 1606)], light=False,
                   clean=[((790, 935), 220)],
                   seam=[((620, 1318), 70), ((720, 1322), 70), ((820, 1322), 70), ((920, 1322), 70), ((1010, 1318), 70), ((540, 1310), 50), ((1040, 1310), 50)]),
    # legs from Kessler's parts bin, mirrored to face left (mostly under the apron; the shoes show)
    "thighF": dict(src="walker.png", flip=True,
                   poly=[(820, 980), (1095, 980), (1100, 1250), (1085, 1480), (1040, 1530), (930, 1530), (880, 1470), (860, 1300)],
                   a=((958, 1010), FH), b=((985, 1485), FK), ws=0.6, caps=[((985, 1485), 62)], ink=(0.74, 0.14, 0.08),
                   clean=[((958, 990), 120)]),
    "shinF": dict(src="u_legs_lean.png", flip=True,
                  poly=[(870, 760), (1110, 760), (1100, 1000), (1040, 1250), (1048, 1390), (1035, 1505), (782, 1505), (788, 1330),
                        (838, 1250), (872, 1000)],
                  a=((975, 790), FK), b=((930, 1260), FA), ws=0.8, caps=[((975, 790), 70)], ink=(0.72, 0.14, 0.09)),
    "thighN": dict(src="u_crossarms.png",
                   poly=[(690, 1000), (880, 1000), (875, 1250), (860, 1560), (820, 1625), (730, 1625), (700, 1560), (690, 1300)],
                   a=((785, 1030), NH), b=((790, 1565), NK), ws=0.9, caps=[((790, 1565), 64)], ink=(0.7, 0.15, 0.1),
                   clean=[((785, 1010), 110)]),
    "shinN": dict(src="u_crossarms.png",
                  poly=[(700, 1480), (890, 1480), (905, 1700), (912, 1950), (935, 2060), (935, 2200), (870, 2235), (690, 2235),
                        (675, 2160), (760, 2060), (780, 1950), (745, 1700)],
                  a=((790, 1560), NK), b=((850, 2040), NA), ws=0.8, caps=[((790, 1560), 64)], ink=(0.68, 0.15, 0.1)),
}
ORDER = ["thighF", "shinF", "thighN", "shinN", "upperF", "foreF", "cigarF", "torso", "apronL", "apronU",
         "head", "glasses", "upperN", "foreN", "pinchN"]
GROUPS = {
    "root": (None, ROOT),
    "legF": ("root", FH), "shinF": ("legF", FK),
    "legN": ("root", NH), "shinN": ("legN", NK),
    "torso": ("root", WAIST),
    "fu": ("torso", FS), "ff": ("fu", FE), "fh": ("ff", FW),
    "aU": ("torso", APRON), "aL": ("aU", HINGE),
    "head": ("torso", N), "gl": ("head", BRIDGE),
    "nu": ("torso", NS), "nf": ("nu", NE), "nh": ("nf", NW),
}
PIECE_GROUP = {"thighF": "legF", "shinF": "shinF", "thighN": "legN", "shinN": "shinN", "torso": "torso",
               "upperF": "fu", "foreF": "ff", "cigarF": "fh", "apronU": "aU", "apronL": "aL", "head": "head",
               "glasses": "gl", "upperN": "nu", "foreN": "nf", "pinchN": "nh"}
HANDS = {}
JOINTS_SKIP = ("root", "torso", "gl")   # no fastener: the root, the torso's own pivot, the pasted-on glasses

STAND = {"legF": 1, "shinF": -1, "legN": -2, "shinN": 1, "fu": 3, "ff": 6, "fh": 0, "nu": 2, "nf": 8, "nh": 0,
         "head": -2, "aU": 0, "aL": 0}
LIE = {**STAND, "torso": -7, "head": -8, "fu": 34, "ff": 72, "fh": -10, "nu": 6, "nf": 14, "aU": 6, "aL": 2,
       "legF": -4, "legN": 6, "shinN": -2}
STALL = {**STAND, "torso": -2, "head": 6, "nu": 56, "nf": 130, "nh": 0, "fu": 6, "ff": 10}   # pinch tip on the glasses (solve_pose search)
CRACK = {**STAND, "torso": 12, "head": 14, "fu": -34, "ff": 70, "fh": 10, "nu": 40, "nf": 96, "nh": 20, "aU": 9, "aL": 12,
         "legF": -5, "shinF": 6, "legN": 9, "shinN": 5, "gl": 14}

CRACK2 = {**STAND, "torso": 5, "head": 8, "gl": -6, "nu": 20, "nf": 50, "aU": 3, "aL": 4}
# ---- board: z-order tree, fasteners, idle, moves, buttons
TREE = ("root", [("legF", ["thighF", ("shinF", ["shinF"])]), ("legN", ["thighN", ("shinN", ["shinN"])]),
                 ("torso", [("fu", ["upperF", ("ff", ["foreF", ("fh", ["cigarF"])])]), "torso",
                            ("aU", [("aL", ["apronL"]), "apronU"]), ("head", ["head", ("gl", ["glasses"])]),
                            ("nu", ["upperN", ("nf", ["foreN", ("nh", ["pinchN"])])])])])
BRAD_IN_PARENT = ("fu", "head", "aL")
CLASSES = {"apronU": "pc-seam"}   # no resting shadow along the apron's fold, so it reads as one apron at rest
IDLE = {
    "root": ([("0%,100%", 0, "0 0"), ("50%", 0, "0 1.5px")], "2.6s", "0s"),
    "torso": ([("0%,100%", 0, None), ("50%", -1, None)], "2.6s", "0s"),
    "head": ([("0%,62%,76%,100%", STAND["head"], None), ("66%", STAND["head"] - 3, None), ("70%", STAND["head"] + 1.5, None)], "3.4s", "0s"),
    "fu": ([("0%,100%", STAND["fu"], None), ("50%", STAND["fu"] + 1.5, None)], "2.6s", "-.4s"),
    "nu": ([("0%,100%", STAND["nu"], None), ("50%", STAND["nu"] - 1.5, None)], "2.6s", "-.9s"),
    "nh": ([("0%,52%,100%", 0, None), ("40%", -7, None), ("46%", 3, None)], "2.9s", "-.5s"),
    "aU": ([("0%,100%", 0, None), ("50%", 0.8, None)], "2.6s", "-.2s"),
    "aL": ([("0%,100%", 0, None), ("50%", 1.6, None)], "2.6s", "-.5s"),
}
MOVES = {
    "lie": ([("0%", STAND), ("26%,72%", LIE), ("100%", STAND)],
            [("0%", "0 0"), ("26%,72%", "-10px 0"), ("100%", "0 0")], "1.8s", "ease-in-out"),
    "stall": ([("0%", STAND), ("30%,74%", STALL), ("100%", STAND)], None, "2.2s", "ease-in-out"),
    "crack": ([("0%", STAND), ("16%", CRACK), ("46%", CRACK2), ("100%", STAND)],
              [("0%", "0 0"), ("16%", "24px 0"), ("46%", "8px 0"), ("100%", "0 0")], "1.1s", "cubic-bezier(.2,.7,.3,1)"),
}
EXTRA_CSS = """.fib{position:absolute;width:58px;height:42px;opacity:0;pointer-events:none}
.fib-h{position:absolute;inset:0;filter:drop-shadow(0 2px 2px rgba(0,0,0,0.6))}
.lie .fib{animation:fib 1.8s linear 1}
.lie .fib-a{animation:fib-a 1.8s ease-in 1}
.lie .fib-b{animation:fib-b 1.8s ease-in 1}
@keyframes fib{0%,28%{opacity:0;scale:0.4}34%{opacity:1;scale:1.08}40%,58%{opacity:1;scale:1}76%,100%{opacity:0;scale:1}}
@keyframes fib-a{0%,52%{translate:0 0;rotate:0deg}76%,100%{translate:-9px 6px;rotate:-14deg}}
@keyframes fib-b{0%,52%{translate:0 0;rotate:0deg}76%,100%{translate:8px 9px;rotate:12deg}}
.glint{position:absolute;width:9px;height:9px;background:#bdbdbd;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);opacity:0;pointer-events:none;animation:glint 5.2s ease-in-out infinite}
.glint.g2{width:7px;height:7px;animation-delay:-2.6s}
@keyframes glint{0%,86%,100%{opacity:0;scale:0.3}91%{opacity:0.95;scale:1}}
.stall .glint{animation:glint-s 2.2s ease-in-out 1}
@keyframes glint-s{0%,34%{opacity:0;scale:0.3}44%,62%{opacity:1;scale:1.25}72%,100%{opacity:0;scale:0.3}}
"""
BUTTONS = [("LIE", "lie", 1860), ("STALL", "stall", 2260), ("CRACK", "crack", 1160)]
TITLE, TAG = "Felix Moreau", "[THE FORGER]"
