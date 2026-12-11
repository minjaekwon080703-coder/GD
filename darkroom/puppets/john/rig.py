# ---------------- John Doe draft A: tweed flat cap, head bowed, grey herringbone coat, red jumper (Stock 468714326) ----------------
import os as _o
JA = "AdobeStock_468714326_cutout.png"
if _o.environ.get("JOHN") == "A":
    PIECES.update({
        "head": dict(src=JA, shade=True,
                     poly=[(275, 0), (600, 0), (612, 70), (600, 120), (590, 190), (560, 260), (520, 300), (470, 330), (400, 330), (360, 300), (330, 250), (300, 190), (272, 120)],
                     a=((430, 330), (300, 236)), b=((430, 40), (302, 132)), ws=1.0, ink=(0.62, 0.16, 0.12), border=True, dots=False),
        "coat": dict(src=JA,
                     poly=[(300, 220), (420, 320), (520, 330), (600, 150), (700, 250), (820, 300), (900, 500), (940, 800), (950, 1126), (130, 1126), (120, 900), (20, 750), (60, 400), (110, 320), (250, 270)],
                     a=((480, 320), (300, 222)), b=((520, 1110), (302, 520)), ws=0.95, ink=(0.6, 0.2, 0.12), border=True),
    })
    ORDER = ["thighB", "shinB", "thighF", "shinF", "upperF", "foreF", "fistF", "pointF", "jabF",
             "coat", "head", "upperB", "foreB", "fistB"]

# ---------------- John Doe draft B: black overcoat to the knee, flat cap (Stock 141723447) ----------------
