# ---------------- Harold Pruitt: heavy, balding, round spectacles; bowler held low in the front hand ----------------
import os as _o
PH = "AdobeStock_227531059_cutout.png"      # heavy senior man in spectacles (head; B's jacket too)
PV = "AdobeStock_368035865_vest_cutout.png"  # pinstripe three-piece with a watch chain (hat painted out)
PB = "AdobeStock_368035865_cutout.png"       # the bowler held in a gloved hand
if _o.environ.get("PRUITT") in ("A", "B"):
    PIECES.update({
        "head": dict(src=PH, shade=False,
                     poly=[(489, 67), (709, 42), (768, 118), (773, 253), (751, 337), (709, 396), (641, 435), (574, 430), (515, 380), (481, 321), (452, 270), (435, 186), (447, 118)],
                     a=((630, 430), (300, 238)), b=((610, 45), (302, 108)), ws=1.0, ink=(0.45, 0.2, 0.2), border=True, dots=True),
        "hatHeld": dict(src=PB,
                        poly=[(1127, 498), (1181, 439), (1206, 405), (1333, 391), (1451, 398), (1510, 430), (1518, 506), (1501, 557), (1451, 582), (1282, 590), (1164, 565), (1127, 531)],
                        a=((1127, 515), (134, 592)), b=((1518, 506), (238, 590)), ws=1.0, ink=(0.7, 0.18, 0.08), border=True),
    })
    if _o.environ.get("PRUITT") == "A":
        PIECES["coat"] = dict(src=PV,
            poly=[(793, 0), (1181, 0), (1300, 42), (1312, 169), (1318, 388), (1325, 675), (1324, 995), (1181, 1021), (1088, 877), (1012, 869), (911, 869), (835, 877), (793, 1037), (675, 1032), (680, 945), (700, 506), (700, 202), (705, 67), (720, 25)],
            a=((1000, 0), (300, 222)), b=((1000, 1030), (302, 530)), ws=1.5, ink=(0.55, 0.2, 0.15), border=True)
    else:
        PIECES["coat"] = dict(src=PH,
            poly=[(506, 422), (759, 413), (995, 506), (1080, 641), (1113, 844), (1117, 1122), (110, 1122), (118, 844), (160, 641), (253, 506)],
            a=((630, 420), (300, 226)), b=((630, 1122), (302, 530)), ws=0.72, ink=(0.6, 0.18, 0.12), border=True)
    ORDER = ["thighB", "shinB", "thighF", "shinF", "upperF", "foreF", "fistF", "pointF", "jabF",
             "coat", "head", "upperB", "foreB", "fistB", "hatHeld"]
    PIECE_GROUP["hatHeld"] = "bh"
