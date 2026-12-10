"""Small inverse-kinematics search over the rig's joint chain (rest coords -> posed board coords)."""
import os as _os
KIT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # the kit folder

import itertools, math, sys
import numpy as np
sys.path.insert(0, _os.path.join(KIT, "scripts"))
import rig as R
from preview import about


def mats(pose):
    M = {}
    for g, (par, piv) in R.GROUPS.items():
        A = about(piv, pose.get(g, 0))
        M[g] = A if par is None else M[par] @ A
    return M


def at(pose, group, p):
    v = mats(pose)[group] @ np.array([p[0], p[1], 1.0])
    return (float(v[0]), float(v[1]))


def search(base, keys, ranges, cost):
    best = None
    for vals in itertools.product(*ranges):
        pose = {**base, **dict(zip(keys, vals))}
        c = cost(pose)
        if best is None or c < best[0]:
            best = (c, dict(zip(keys, vals)))
    return best
