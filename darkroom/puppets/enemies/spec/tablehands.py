import sys, os; sys.path.insert(0, "/tmp/en/spec")
from common import *
# raised fists: (src, W, x0, x1, top, wrist)
RF = [("285264158",3000,167,433,117,500),("285264158",3000,573,900,100,500),("285264158",3000,1040,1350,117,483),
      ("285264158",3000,1573,1867,117,500),("285264158",3000,2060,2423,100,467),("285264158",3000,2523,2900,117,500),
      ("367787020",3000,183,533,260,667),("367787020",3000,773,1100,293,700),("367787020",3000,1383,1700,300,683),
      ("367787020",3000,1950,2283,260,667),("367787020",3000,2550,2883,317,700)]
PALMS = [("302129883",3000,40,330,60,400),("302129883",3000,340,600,60,390),("302129883",3000,620,900,60,390),
         ("302129883",3000,900,1170,60,390),("302129883",3000,1160,1400,60,390)]
def raised(i, side, pivot, h=112, ws=1.4, arm=15):
    s, W, x0, x1, top, wr = RF[i]
    if side == "R": s, x0, x1 = s + "m", W - 1 - x1, W - 1 - x0
    cx = (x0 + x1) / 2
    return P(s + ".png", rect(x0 - 25, top - 25, x1 + 25, wr + arm), ((cx, wr), (pivot[0], pivot[1] + 8)), ((cx, top), (pivot[0], pivot[1] + h)), ws=ws, ink=(0.32,0.26,0.2))
def palm(i, side, pivot, h=134, ws=1.05):
    s, W, x0, x1, top, wr = PALMS[i]
    if side == "R": s, x0, x1 = s + "m", W - 1 - x1, W - 1 - x0
    cx = (x0 + x1) / 2
    return P(s + ".png", rect(x0 - 20, top - 20, x1 + 20, wr + 60), ((cx, wr), pivot), ((cx, top), (pivot[0], pivot[1] + h)), ws=ws, ink=(0.32,0.26,0.2))
N = int(os.environ["NOB"]); F = int(os.environ.get("FIST", 0)); PL = int(os.environ.get("PALM", 0)); p = f"nob{N}_t"
if N > 10:
    k = N - 10
    if k <= 6:
        PIECES = {f"kp{k}-handL": raised(4 + k, "L", (298, 722)), f"kp{k}-handR": raised(4 + k, "R", (502, 722))}
    else:
        PIECES = {f"kp{k}-handL": fist(3, (298, 722), down=112, ws=1.1)}
    ORDER = list(PIECES); PL = None
if PL is not None: PIECES = {
  f"{p}-handL": raised(F, "L", (298, 722)),
  f"{p}-handR": raised(F, "R", (502, 722)),
  f"{p}-openL": palm(PL, "L", (296, 716)),
  f"{p}-openR": palm(PL, "R", (504, 716)),
}
ORDER = list(PIECES)
