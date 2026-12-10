"""Writes rig/rig.json: the joint tree, every piece's cut and fit, the draw order, the poses and the prop points,
read from scripts/rig.py, plus each piece's /_blob/ asset id from rig/assets.json.
Usage: python3 scripts/export_rig.py"""
import json
import os
import sys

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(KIT, "scripts"))
import rig as R

assets = json.load(open(os.path.join(KIT, "rig", "assets.json")))
placed = json.load(open(os.path.join(KIT, "out", "pieces.json")))
joints = [{"name": n, "parent": par, "pivot": list(p)} for n, (par, p) in R.GROUPS.items()]
pieces = []
for z, name in enumerate(R.ORDER):
    sp = R.PIECES[name]
    pieces.append({
        "name": name, "z": z, "joint": R.PIECE_GROUP[name],
        "source": "sources/cutouts/" + sp["src"],
        "poly": [list(p) for p in sp["poly"]],
        "hole": [list(p) for p in sp.get("hole", [])] or None,
        "fit_a": {"photo": list(sp["a"][0]), "board": list(sp["a"][1])},
        "fit_b": {"photo": list(sp["b"][0]), "board": list(sp["b"][1])},
        "width_scale": sp.get("ws", 1.0),
        "mirror": bool(sp.get("flip")),
        "stretch": sp.get("flare"),
        "caps": [{"centre": list(c), "radius": r} for c, r in sp.get("caps", [])],
        "border": bool(sp.get("border")),
        "white_background": bool(sp.get("whitebg")),
        "brim_shade": bool(sp.get("shade")),
        "halftone_in_lights": sp.get("dots", True) is not False,
        "ink": list(sp.get("ink", (0.6, 0.18, 0.12))),
        "placed": placed.get(name),
        "asset": "/_blob/" + assets[name] if name in assets else None,
    })
poses = {k: v for k, v in vars(R).items() if k.isupper() and k not in ("GROUPS", "PIECE_GROUP", "PIECES") and isinstance(v, dict) and "torso" in v}
props = {k: list(getattr(R, k)) for k in ("CIG_TIP", "LIGHTER", "FLAME", "MATCHBOOK") if hasattr(R, k)}
out = {"board": {"width": R.W, "height": R.H}, "joints": joints, "pieces": pieces, "order": R.ORDER,
       "poses": poses, "props": props, "backdrop_assets": {k: "/_blob/" + v for k, v in assets.items() if k.startswith("bg_")}}
json.dump(out, open(os.path.join(KIT, "rig", "rig.json"), "w"), indent=1)
print("rig/rig.json:", len(joints), "joints,", len(pieces), "pieces,", len(poses), "poses")
