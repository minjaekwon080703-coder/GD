"""Helpers for collage rigs on the dock heavy skeleton: pieces from joint points picked on each photo.
seg() cuts a limb as a band from p to q (photo coordinates, before any flip) and fits it onto the board's joints."""
import math

N, WAIST = (428, 264), (428, 505)
FS, FE, FW = (352, 330), (342, 470), (338, 606)
NS, NE, NW = (502, 330), (510, 470), (508, 606)
FH, FK, FA = (404, 520), (400, 712), (396, 870)
NH, NK, NA = (454, 520), (460, 712), (464, 870)
BODY_INK = (0.3, 0.26, 0.22)


def band(p, q, w, e0=0.12, e1=0.12, w1=None):
    w1 = w if w1 is None else w1
    dx, dy = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
    a = (p[0] - ux * e0 * L, p[1] - uy * e0 * L); b = (q[0] + ux * e1 * L, q[1] + uy * e1 * L)
    return [(round(a[0] + nx * w), round(a[1] + ny * w)), (round(b[0] + nx * w1), round(b[1] + ny * w1)),
            (round(b[0] - nx * w1), round(b[1] - ny * w1)), (round(a[0] - nx * w), round(a[1] - ny * w))]


def seg(src, p, q, w, dp, dq, flip=False, caps=(True, True), e0=0.12, e1=0.12, w1=None, ws=1.0, border=False, ink=BODY_INK, **kw):
    c = []
    if caps[0]: c.append((p, round(w * 0.95)))
    if caps[1]: c.append((q, round((w1 or w) * 0.9)))
    d = dict(src=src, poly=band(p, q, w, e0, e1, w1), a=(p, dp), b=(q, dq), ws=ws, caps=c, smooth=(7, 2.0) if border else (11, 3.2),
             ink=ink, border=border)
    if flip: d["flip"] = True
    d.update(kw)
    return d


def leg(src, hip, knee, ankle, wt, ws_, side, flip=False, toe=0.3, ink=(0.34, 0.24, 0.2)):
    """thigh and shin (the shin runs on past the ankle to take in the shoe)"""
    H, K, A = (FH, FK, FA) if side == "F" else (NH, NK, NA)
    th = seg(src, hip, knee, wt, H, K, flip=flip, caps=(False, True), e0=0.05, ink=ink, clean=[(hip, wt)])
    sh = seg(src, knee, ankle, ws_, K, A, flip=flip, caps=(False, False), e0=0.1, e1=toe, w1=ws_ * 1.7, ink=ink, clean=[(knee, ws_)])
    return th, sh


def head(src, poly, neck, crown, flip=False, crown_to=(430, 98)):
    return dict(src=src, poly=poly, a=(neck, N), b=(crown, crown_to), flip=flip, border=True, smooth=(9, 2.6), clahe=1.5,
                ink=(0.34, 0.26, 0.2), clean=[(neck, 60)])


def torso(src, poly, neck, waist, ws=1.0, flip=False):
    return dict(src=src, poly=poly, a=(neck, N), b=(waist, WAIST), ws=ws, flip=flip, smooth=(11, 3.2), ink=BODY_INK, clean=[(neck, 60)])


def arm(src, sh, el, wr, w, side, flip=False, ink=BODY_INK):
    S, E, W = (FS, FE, FW) if side == "F" else (NS, NE, NW)
    return (seg(src, sh, el, w, S, E, flip=flip, ink=ink), seg(src, el, wr, w * 0.85, E, W, flip=flip, ink=ink))


def hand(src, wr, tip, w, side, flip=False, to=None, **kw):
    W = FW if side == "F" else NW
    return seg(src, wr, tip, w, W, to or (W[0], W[1] + 60), flip=flip, caps=(True, False), e0=0.0, e1=0.15, border=False, **kw)


def write(name, P):
    out = "from auto import *\nPIECES = " + repr(P) + "\n"
    open(f"/tmp/bx/specs/p_{name}.py", "w").write("PIECES = " + repr(P) + "\n")
