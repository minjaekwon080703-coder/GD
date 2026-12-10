"""Poses a puppet with the same transforms as the board's CSS and writes a contact sheet.
Usage: python3 preview.py <rig module> POSE[:hand][:dx] ...   e.g.  python3 preview.py rig_thug STAND SWING:swingN:-26
Writes prev_<rig>.jpg (half size) and prev_<rig>_1.jpg (first pose, full size, with the joints marked)."""
import importlib
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
SS = 2


def about(p, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    T = np.array([[1, 0, p[0]], [0, 1, p[1]], [0, 0, 1]]); Ti = np.array([[1, 0, -p[0]], [0, 1, -p[1]], [0, 0, 1]])
    return T @ np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]) @ Ti


def mats(R, pose, root_t=(0, 0)):
    M = {}
    for g, (par, piv) in R.GROUPS.items():
        A = about(piv, pose.get(g, 0))
        M[g] = (np.array([[1, 0, root_t[0]], [0, 1, root_t[1]], [0, 0, 1]]) @ A) if par is None else M[par] @ A
    return M


def at(R, pose, group, p):
    v = mats(R, pose)[group] @ np.array([p[0], p[1], 1.0])
    return (float(v[0]), float(v[1]))


def render(R, meta, imgs, pose, root_t=(0, 0), show=None, bg=(40, 40, 40, 255), marks=False):
    M = mats(R, pose, root_t)
    hidden = set()
    for grp, hs in getattr(R, "HANDS", {}).items():
        want = show if show in hs else hs[0]
        hidden |= set(h for h in hs if h != want)
    cv = Image.new("RGBA", (R.W, R.H), bg)
    for n in R.ORDER:
        if n in hidden:
            continue
        i = meta[n]
        L = M[R.PIECE_GROUP[n]] @ np.array([[1 / SS, 0, i["x"]], [0, 1 / SS, i["y"]], [0, 0, 1]])
        inv = np.linalg.inv(L)
        cv.alpha_composite(imgs[n].transform((R.W, R.H), Image.AFFINE, tuple(inv[:2].flatten()), resample=Image.BICUBIC))
    if marks:
        d = ImageDraw.Draw(cv)
        for g, (par, piv) in R.GROUPS.items():
            x, y = (M[g] @ np.array([piv[0], piv[1], 1.0]))[:2]
            d.ellipse([x - 4, y - 4, x + 4, y + 4], outline=(255, 60, 60, 255), width=2)
    return cv


if __name__ == "__main__":
    R = importlib.import_module(sys.argv[1])
    OUT = os.path.join(HERE, "out_" + R.NAME) + "/"
    meta = json.load(open(OUT + "pieces.json"))
    imgs = {n: Image.open(OUT + n + ".webp").convert("RGBA") for n in R.ORDER}
    specs = sys.argv[2:] or ["STAND"]
    sheet = Image.new("RGBA", (R.W * len(specs), R.H), (28, 28, 28, 255))
    for k, sp in enumerate(specs):
        parts = sp.split(":")
        pose = getattr(R, parts[0])
        show = parts[1] if len(parts) > 1 and parts[1] else None
        dx = float(parts[2]) if len(parts) > 2 else 0
        sheet.paste(render(R, meta, imgs, pose, (dx, 0), show), (k * R.W, 0))
        if k == 0:
            render(R, meta, imgs, pose, (dx, 0), show, marks=True).convert("RGB").save(
                os.path.join(HERE, f"prev_{R.NAME}_1.jpg"), quality=88)
    sheet.convert("RGB").resize((R.W * len(specs) // 2, R.H // 2)).save(os.path.join(HERE, f"prev_{R.NAME}.jpg"), quality=86)
    print("ok")
