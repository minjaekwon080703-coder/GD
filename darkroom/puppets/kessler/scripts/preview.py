import os as _os
KIT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # the kit folder
import json, math, sys
import numpy as np
from PIL import Image
sys.path.insert(0, _os.path.join(KIT, "scripts"))
import rig as R
OUT = _os.path.join(KIT, "out") + "/"
SS = 2
meta = json.load(open(OUT + "pieces.json"))
imgs = {n: Image.open(OUT + n + ".webp").convert("RGBA") for n in R.ORDER}

def about(p, deg, skew=0.0):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    Rm = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    K = np.array([[1, math.tan(math.radians(skew)), 0], [0, 1, 0], [0, 0, 1]])
    T = np.array([[1, 0, p[0]], [0, 1, p[1]], [0, 0, 1]]); Ti = np.array([[1, 0, -p[0]], [0, 1, -p[1]], [0, 0, 1]])
    return T @ Rm @ K @ Ti

def render(pose, root_t=(0, 0), hide=("pointF", "jabF"), bg=(46, 46, 46, 255)):
    M = {}
    for g, (par, piv) in R.GROUPS.items():
        A = about(piv, pose.get(g, 0), pose.get(g + "_k", 0))
        if par is None:
            M[g] = np.array([[1, 0, root_t[0]], [0, 1, root_t[1]], [0, 0, 1]]) @ A
        else:
            M[g] = M[par] @ A
    cv = Image.new("RGBA", (R.W, R.H), bg)
    for n in R.ORDER:
        if n in hide: continue
        i = meta[n]
        L = M[R.PIECE_GROUP[n]] @ np.array([[1 / SS, 0, i["x"]], [0, 1 / SS, i["y"]], [0, 0, 1]])
        inv = np.linalg.inv(L)
        cv.alpha_composite(imgs[n].transform((R.W, R.H), Image.AFFINE, tuple(inv[:2].flatten()), resample=Image.BICUBIC))
    return cv

if __name__ == "__main__":
    poses = [(R.STAND, (0, 0), ("pointF", "jabF")), (R.JAB, (20, 0), ("pointF", "fistF")),
             (R.LEAN, (10, 0), ("fistF", "jabF")), (R.HIT, (-30, 0), ("pointF", "jabF")),
             (R.KEEP, (0, 0), ("pointF", "jabF")), (R.MATCH, (0, 0), ("fistF", "jabF")),
             (R.LEANON, (10, 0), ("pointF", "jabF")), (R.YANK, (4, 0), ("pointF", "jabF"))]
    sheet = Image.new("RGBA", (R.W * len(poses), R.H), (28, 28, 28, 255))
    for k, (p, t, hd) in enumerate(poses):
        sheet.paste(render(p, t, hd), (k * R.W, 0))
    sheet.convert("RGB").resize((R.W * len(poses) // 2, R.H // 2)).save(_os.path.join(KIT, "previews", "poses.jpg"), quality=86)
    render(R.STAND).convert("RGB").save(_os.path.join(KIT, "previews", "stand.jpg"), quality=90)
