"""Builds Kessler-mix.dc.html: the noir puppet and the collage puppet mixed. Slim noir body widened at the
shoulders, the cigarette face turned to his right, hinged coat tails that overlap into one coat at rest, posterized greys with halftone in
the light patches, standing at rest, on the collage backdrop."""
import os as _os
KIT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # the kit folder

import json
import math
import random
import sys

sys.path.insert(0, _os.path.join(KIT, "scripts"))
from collage_helpers import torn, cut, blob, tape, gloom
from fonts import FONTS, BT, DL, TS
import rig as R

OUT = sys.argv[1] if len(sys.argv) > 1 else _os.path.join(KIT, "build", "Kessler-mix.dc.html")
M = json.load(open(_os.path.join(KIT, "out", "pieces.json")))
B = json.load(open(_os.path.join(KIT, "rig", "assets.json")))
W, H = R.W, R.H
SHIFT = 12

GRAIN = (
    f'<svg aria-hidden="true" width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="position: absolute; left: 0; top: 0; pointer-events: none; opacity: 0.16; mix-blend-mode: overlay">'
    '<filter id="ngrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"></feTurbulence>'
    f'<feColorMatrix type="saturate" values="0"></feColorMatrix></filter><rect width="{W}" height="{H}" filter="url(#ngrain)"></rect></svg>'
)
VIGNETTE = '<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 78% 72% at 52% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.66) 100%)"></div>'


def backdrop(seed):
    lines = "".join('<div style="height: 2px; margin: 5px 0; background: #3a3a3a"></div>' for _ in range(9))
    def news(left, top, w, rot, sd, head, size, body=True):
        return (
            f'<div aria-hidden="true" style="position: absolute; left: {left}px; top: {top}px; width: {w}px; transform: rotate({rot}deg); filter: drop-shadow(0 6px 8px rgba(0,0,0,0.7))">'
            f'<div style="box-sizing: border-box; padding: 10px 14px 12px; background: #a9a9a9; clip-path: {torn(sd, ax=2.2, ay=3, step=5)}">'
            f'<div style="font-family: {DL}; font-size: {size}px; line-height: 0.95; color: #141414; letter-spacing: 1px">{head}</div>'
            + (f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 6px">' + "".join(f"<div>{lines}</div>" for _ in range(3)) + "</div>" if body else "")
            + "</div></div>")
    return (
        # black card with a little texture
        '<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 70% 60% at 45% 35%, #1c1c1c 0%, #0c0c0c 100%)"></div>'
        # a printed strip of the city in the fog, torn out and laid behind him
        f'<img aria-hidden="true" src="/_blob/{B["bg_skyline"]}" alt="" style="position: absolute; left: 22px; top: 70px; width: 760px; height: 420px; transform: rotate(-2.5deg); filter: drop-shadow(0 10px 12px rgba(0,0,0,0.75))">'
        # the streetlamp, a tall torn strip on the right
        f'<img aria-hidden="true" src="/_blob/{B["bg_lamp"]}" alt="" style="position: absolute; left: 556px; top: 300px; width: 230px; height: 440px; transform: rotate(3.5deg); filter: drop-shadow(0 10px 12px rgba(0,0,0,0.75))">'
        # torn newsprint
        + news(470, 640, 300, -4, seed + 5, "ABRAMS TO DIE<br>AT DAWN", 34)
        + news(36, 500, 150, 6, seed + 6, "LATE EDITION", 20, body=False)
        + f'<div aria-hidden="true" style="position: absolute; left: 640px; top: 96px; transform: rotate(7deg); filter: drop-shadow(0 4px 5px rgba(0,0,0,0.6))"><div style="padding: 5px 10px 4px; background: #9c9c9c; color: #d42a22; font-family: {TS}; font-size: 18px; letter-spacing: 1px; clip-path: {cut(seed + 7, 4)}">[3:15 A.M.]</div></div>'
        # safelight: red tissue, top right
        f'<div aria-hidden="true" style="position: absolute; left: 540px; top: -70px; width: 360px; height: 300px; background: #d42a22; opacity: 0.2; clip-path: {blob(seed + 1, n=28, jit=0.2)}"></div>'
        # wet street: torn black card, and his shadow
        f'<div aria-hidden="true" style="position: absolute; left: -20px; top: 876px; width: 860px; height: 110px; background: #0a0a0a; clip-path: {torn(seed + 3, ax=0, ay=12, step=4, sides="t")}"></div>'
        f'<div aria-hidden="true" style="position: absolute; left: {150 + SHIFT}px; top: 908px; width: 340px; height: 30px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,0.9), rgba(0,0,0,0))"></div>'
    )


def img(name, cls=""):
    i = M[name]
    return (f'<img class="pc {cls}" src="/_blob/{B[name]}" alt="" '
            f'style="left: {i["x"]}px; top: {i["y"]}px; width: {i["w"]}px; height: {i["h"]}px">')


def brad(p):
    return f'<div class="brad" style="left: {p[0] - 3.5}px; top: {p[1] - 3.5}px"></div>'


def g(name, inner):
    return f'<div class="g g-{name}">{inner}</div>'


rnd = random.Random(77)
scraps = ""
for k in range(10):
    ang = rnd.uniform(-2.6, 0.9)
    dist = rnd.uniform(70, 170)
    dx, dy = dist * math.cos(ang), dist * math.sin(ang)
    s = rnd.uniform(8, 18)
    scraps += (
        f'<div class="scrap" style="left: {318 + rnd.uniform(-12, 12):.0f}px; top: {196 + rnd.uniform(-12, 16):.0f}px; '
        f'width: {s:.0f}px; height: {s * rnd.uniform(0.6, 1.1):.0f}px; --dx: {dx:.0f}px; --dy: {dy:.0f}px; --r: {rnd.uniform(-260, 260):.0f}deg; '
        f'animation-delay: {rnd.uniform(0, 0.08):.2f}s; background: {"#d42a22" if k % 3 else "#b3201a"}; clip-path: {blob(900 + k, n=9, jit=0.45)}"></div>'
    )

def prop(cls, c, w, h, extra=""):
    return f'<div class="prop {cls}" style="left: {c[0] - w / 2:.1f}px; top: {c[1] - h / 2:.1f}px; width: {w}px; height: {h}px{extra}"></div>'


LIGHTER = prop("lighter", R.LIGHTER, 12, 22)
FLAME = prop("flame", R.FLAME, 12, 20)
MATCHBOOK = (f'<div class="prop mb" style="left: {R.MATCHBOOK[0] - 9:.1f}px; top: {R.MATCHBOOK[1] - 13:.1f}px; width: 18px; height: 26px">'
             '<div class="mb-i"><div class="mb-strip"></div><div class="mb-mark">M</div></div></div>')
srnd = random.Random(31)
SMOKE = "".join(
    prop("smoke", R.CIG_TIP, w, round(w * 0.8),
         f"; --dx: {dx}px; --dy: {dy}px; animation-delay: {dl}s; clip-path: {blob(950 + k, n=10, jit=0.35)}")
    for k, (w, dx, dy, dl) in enumerate(((18, -16, -70, 0), (24, -34, -96, 0.18), (16, -8, -58, 0.34))))

puppet = g("root",
    # the back of the coat: lower piece under the upper, so the round hinge end stays hidden
    g("torsoBack", g("tK1", g("tK2", img("tailK2")) + img("tailK1")))
    + g("legB", img("thighB") + g("shinB", img("shinB")))
    + g("legF", img("thighF") + g("shinF", img("shinF")))
    + g("torso",
        # far arm first, so it sits behind the coat and chest
        g("fu", img("upperF") + g("ff", img("foreF") + brad(R.FE)
            + g("fh", img("fistF", "pf-fist") + img("pointF", "pf-point") + img("jabF", "pf-jab") + MATCHBOOK)))
        + g("tR1", g("tR2", img("tailR2")) + img("tailR1")) + g("tL1", g("tL2", img("tailL2")) + img("tailL1"))
        + img("shirt") + img("coat")
        + g("head", img("head") + SMOKE + g("hat", img("hat", "pc-hat")))
        # near arm last, in front of everything
        + g("bu", img("upperB") + g("bf", img("foreB") + brad(R.BE) + g("bh", img("fistB") + LIGHTER + FLAME))))
    + f'<div class="scraps">{scraps}</div>'
)

G = R.STAND
origin = "".join(
    f".g-{n}{{transform-origin:{p[0]}px {p[1]}px;rotate:{G.get(n, 0)}deg"
    + (f";transform:skewX({G.get(n + '_k', 0)}deg)" if n in R.SKEWED else "") + "}\n"
    for n, (par, p) in R.GROUPS.items())


def kf(name, frames):
    out = []
    for fr in frames:
        pct, r, t = fr[0], fr[1], fr[2]
        k = fr[3] if len(fr) > 3 else None
        out.append(f"{pct}{{rotate:{r}deg" + (f";translate:{t}" if t else "") + (f";transform:skewX({k}deg)" if k is not None else "") + "}")
    return f"@keyframes {name}{{{''.join(out)}}}\n"


def two(n, peak, p_in="25%", p_hold="55%"):
    g0, k0, k1 = G[n], G.get(n + "_k"), peak.get(n + "_k")
    sk = n in R.SKEWED
    return [("0%", g0, None, k0 if sk else None), (f"{p_in},{p_hold}", peak[n], None, k1 if sk else None),
            ("100%", g0, None, k0 if sk else None)]


def swing(n, peak, a_in, a_peak, a_back):
    """a coat tail: lags, overshoots, falls back past rest, settles"""
    g0, r = G[n], peak[n]
    return [("0%", g0, None), (a_in, r * 0.4, None), (a_peak, r * 1.12, None), (a_back, r * 0.25, None),
            ("100%", g0, None)]


def flutter(n, peak, a_in, a_peak, a_back):
    """coat: lags, overshoots, falls back"""
    g0, k0, kp = G[n], G[n + "_k"], peak[n + "_k"]
    r = peak[n]
    return [("0%", g0, None, k0), (a_in, r * 0.4, None, kp * 0.35), (a_peak, r * 1.1, None, kp * 1.12),
            (a_back, r * 0.3, None, kp * 0.25), ("100%", g0, None, k0)]


idle = {
    "root": ([("0%,100%", 0, "0 0"), ("50%", 0, "0 2px")], "3.6s", "0s"),
    "torso": ([("0%,100%", 0, None), ("50%", 1, None)], "3.6s", "0s"),
    "torsoBack": ([("0%,100%", 0, None), ("50%", 1, None)], "3.6s", "0s"),
    "head": ([("0%,100%", G["head"], None), ("50%", G["head"] + 2, None)], "5s", "0s"),
    "fu": ([("0%,100%", G["fu"], None), ("50%", G["fu"] + 2, None)], "3.6s", "-.4s"),
    "bu": ([("0%,100%", G["bu"], None), ("50%", G["bu"] - 2, None)], "3.6s", "-.9s"),
    # a little breeze in the coat tails
    "tK1": ([("0%,100%", 0, None), ("50%", 1.5, None)], "2.8s", "0s"),
    "tK2": ([("0%,100%", 0, None), ("50%", 2.5, None)], "2.8s", "-.4s"),
    "tL2": ([("0%,100%", 0, None), ("50%", 1, None)], "3.1s", "-.9s"),
    "tR2": ([("0%,100%", 0, None), ("50%", 1.5, None)], "2.9s", "-1.3s"),
}
J, L, X = R.JAB, R.LEAN, R.HIT
jab = {"root": [("0%", 0, "0 0"), ("22%,55%", 0, "20px 0"), ("100%", 0, "0 0")],
       **{n: two(n, J, "22%") for n in ("torso", "torsoBack", "legB", "shinB", "legF", "shinF")},
       **{n: two(n, J, "22%", "50%") for n in ("fu", "ff", "fh")},
       **{n: two(n, J) for n in ("bu", "bf")},
       "head": two("head", J, "25%", "25%"),
       "hat": [("0%", 0, "0 0"), ("20%", -10, "0 -6px"), ("45%", 6, "0 0"), ("70%", -2, "0 0"), ("100%", 0, "0 0")],
       "tK1": swing("tK1", J, "15%", "40%", "80%"), "tK2": swing("tK2", J, "20%", "46%", "84%"),
       "tL1": swing("tL1", J, "18%", "42%", "82%"), "tL2": swing("tL2", J, "22%", "48%", "86%"),
       "tR1": swing("tR1", J, "18%", "44%", "84%"), "tR2": swing("tR2", J, "22%", "50%", "88%")}
lean = {"root": [("0%", 0, "0 0"), ("25%,75%", 0, "10px 0"), ("100%", 0, "0 0")],
        **{n: two(n, L, "25%", "75%") for n in ("torso", "torsoBack", "legB", "shinB", "legF", "shinF", "fu", "ff", "fh", "bu", "bf", "head", "hat",
                                                "tK1", "tK2", "tL1", "tL2", "tR1", "tR2")}}
hit = {"root": [("0%", 0, "0 0"), ("18%", 0, "-30px 0"), ("50%", 0, "-8px 0"), ("100%", 0, "0 0")],
       "torso": [("0%", 0, None), ("18%", X["torso"], None), ("50%", 5, None), ("100%", 0, None)],
       "torsoBack": [("0%", 0, None), ("18%", X["torsoBack"], None), ("50%", 5, None), ("100%", 0, None)],
       "head": [("0%", G["head"], None), ("15%", X["head"], None), ("45%", 8, None), ("100%", G["head"], None)],
       "hat": [("0%", 0, "0 0"), ("30%", -40, "-30px -80px"), ("65%", 10, "0 -10px"), ("85%,100%", 0, "0 0")],
       **{n: [("0%", G[n], None), ("18%", X[n], None), ("100%", G[n], None)] for n in ("fu", "ff", "bu", "bf", "legB", "shinB", "legF", "shinF")},
       "tK1": swing("tK1", X, "16%", "32%", "66%"), "tK2": swing("tK2", X, "20%", "38%", "72%"),
       "tL1": swing("tL1", X, "18%", "34%", "68%"), "tL2": swing("tL2", X, "22%", "40%", "74%"),
       "tR1": swing("tR1", X, "18%", "36%", "70%"), "tR2": swing("tR2", X, "22%", "42%", "76%")}

K, MB, LO, YK = R.KEEP, R.MATCH, R.LEANON, R.YANK
keep = {**{n: two(n, K, "22%", "70%") for n in ("torso", "torsoBack", "bu", "bf", "bh")},
        "head": [("0%", G["head"], None), ("24%,64%", K["head"], None), ("100%", G["head"], None)]}
match = {**{n: two(n, MB, "24%", "78%") for n in ("torso", "torsoBack", "fu", "ff", "fh")},
         "head": [("0%", G["head"], None), ("26%,76%", MB["head"], None), ("100%", G["head"], None)]}
leanon = {n: [("0%", G[n], None), ("28%,40%", LO[n], None), ("58%,78%", YK[n], None), ("100%", G[n], None)]
          for n in ("torso", "torsoBack", "head", "legB", "legF", "shinF", "bu", "bf", "bh", "tK1", "tK2", "tL1", "tR1")}
leanon["root"] = [("0%", 0, "0 0"), ("28%,40%", 0, "10px 0"), ("58%,78%", 0, "4px 0"), ("100%", 0, "0 0")]

css = origin
for n, (frames, dur, delay) in idle.items():
    css += kf(f"i-{n}", frames) + f".g-{n}{{animation:i-{n} {dur} ease-in-out {delay} infinite}}\n"
for act, spec, dur, ease in (("jab", jab, ".75s", "cubic-bezier(.2,.8,.2,1)"), ("lean", lean, "2s", "ease-in-out"),
                             ("hit", hit, ".9s", "cubic-bezier(.2,.7,.3,1)"), ("keep", keep, "2.4s", "ease-in-out"),
                             ("match", match, "1.9s", "ease-in-out"), ("leanon", leanon, "1.5s", "cubic-bezier(.3,.6,.3,1)")):
    for n, frames in spec.items():
        css += kf(f"{act}-{n}", frames) + f".{act} .g-{n}{{animation:{act}-{n} {dur} {ease} 1}}\n"
css += """
.g{position:absolute;left:0;top:0;width:800px;height:960px;pointer-events:none}
.pc{position:absolute;display:block;filter:drop-shadow(0 3px 3px rgba(0,0,0,0.7))}
.pc-hat{filter:drop-shadow(0 7px 5px rgba(0,0,0,0.9))}
.pf-point,.pf-jab{opacity:0}
.lean .pf-fist{animation:lean-fist 2s linear 1}
.lean .pf-point{animation:lean-point 2s linear 1}
.jab .pf-fist{animation:jab-fist .75s linear 1}
.jab .pf-jab{animation:jab-jab .75s linear 1}
@keyframes lean-fist{0%,17%{opacity:1}18%,82%{opacity:0}83%,100%{opacity:1}}
@keyframes lean-point{0%,17%{opacity:0}18%,82%{opacity:1}83%,100%{opacity:0}}
@keyframes jab-fist{0%,14%{opacity:1}15%,62%{opacity:0}63%,100%{opacity:1}}
@keyframes jab-jab{0%,14%{opacity:0}15%,62%{opacity:1}63%,100%{opacity:0}}
.match .pf-fist{animation:match-fist 1.9s linear 1}
.match .pf-point{animation:match-point 1.9s linear 1}
@keyframes match-fist{0%,13%{opacity:1}14%,85%{opacity:0}86%,100%{opacity:1}}
@keyframes match-point{0%,13%{opacity:0}14%,85%{opacity:1}86%,100%{opacity:0}}
.prop{position:absolute;pointer-events:none;opacity:0}
.lighter{border:1.5px solid #b9b9b9;border-radius:2px;background:radial-gradient(circle, rgba(16,16,16,0.55) 0.8px, rgba(0,0,0,0) 1.15px) 0 0/3px 3px, #7c7c7c;box-shadow:inset 0 -7px 0 -5px #2e2e2e, 0 2px 2px rgba(0,0,0,0.6)}
.flame{background:#bdbdbd;transform-origin:50% 0;clip-path:polygon(50% 100%, 74% 62%, 88% 36%, 80% 12%, 50% 0%, 20% 12%, 12% 36%, 26% 62%)}
.keep .lighter{animation:keep-lighter 2.4s linear 1}
.keep .flame{animation:keep-flame 2.4s linear 1}
@keyframes keep-lighter{0%,9%{opacity:0}10%,86%{opacity:1}87%,100%{opacity:0}}
@keyframes keep-flame{0%,25%{opacity:0;scale:0.4 0.3}28%{opacity:1;scale:1 1.15}34%{scale:0.85 0.9}40%{scale:1.05 1.2}46%{scale:0.9 0.95}52%{opacity:1;scale:1 1.1}57%,100%{opacity:0;scale:0.6 0.4}}
.smoke{background:#8d8d8d}
.keep .smoke{animation:keep-smoke 2.4s ease-out 1 both}
@keyframes keep-smoke{0%,55%{opacity:0;translate:0 0;scale:0.5}62%{opacity:0.55}100%{opacity:0;translate:var(--dx) var(--dy);scale:1.7}}
.mb-i{position:absolute;inset:0;background:BONEPAPER;border:1.5px solid BONELIGHT;border-radius:1px;box-shadow:0 2px 3px rgba(0,0,0,0.7)}
.mb-strip{position:absolute;left:1px;right:1px;top:1px;height:5px;background:BONEDARK}
.mb-mark{position:absolute;left:0;right:0;top:9px;text-align:center;font-family:'Top Secret', 'Courier New', monospace;font-size:9px;line-height:1;color:#3a342a;rotate:180deg}
.match .mb{animation:match-mb 1.9s linear 1}
.match .mb-i{animation:match-toss 1.9s cubic-bezier(.3,.6,.4,1) 1}
@keyframes match-mb{0%,17%{opacity:0}18%,84%{opacity:1}85%,100%{opacity:0}}
@keyframes match-toss{0%,30%{translate:0 0;rotate:0deg;scale:1 1}41%{translate:0 30px;rotate:200deg;scale:-1 1}52%,100%{translate:0 0;rotate:360deg;scale:1 1}}
.leanon .pc{animation:red-edge 1.5s linear 1}
@keyframes red-edge{0%,100%{filter:drop-shadow(0 3px 3px rgba(0,0,0,0.7)) drop-shadow(1.6px 0 0 rgba(179,32,26,0)) drop-shadow(-1.6px 0 0 rgba(179,32,26,0)) drop-shadow(0 -1.6px 0 rgba(179,32,26,0))}22%,82%{filter:drop-shadow(0 3px 3px rgba(0,0,0,0.7)) drop-shadow(1.6px 0 0 rgba(179,32,26,1)) drop-shadow(-1.6px 0 0 rgba(179,32,26,1)) drop-shadow(0 -1.6px 0 rgba(179,32,26,1))}}
.pz.neg{filter:grayscale(1) invert(1) brightness(0.72);animation:neg-flick 0.24s steps(2) 4}
@keyframes neg-flick{0%{opacity:1;translate:0 0}50%{opacity:0.82;translate:2px 0}100%{opacity:1;translate:0 0}}
.brad{position:absolute;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #9a9a9a 0, #4a4a4a 45%, #141414 100%);box-shadow:0 1px 2px rgba(0,0,0,0.8)}
.scraps{position:absolute;inset:0}
.scrap{position:absolute;opacity:0;filter:drop-shadow(0 2px 2px rgba(0,0,0,0.6))}
.hit .scrap{animation:scrap .8s cubic-bezier(.15,.7,.3,1) 1 both}
@keyframes scrap{0%{opacity:0;translate:0 0;rotate:0deg}12%{opacity:1}70%{opacity:1}100%{opacity:0;translate:var(--dx) var(--dy);rotate:var(--r)}}
.ctl:hover .strip{translate:0 -3px}.strip{transition:translate .15s ease-out}
.ctl:focus-visible{outline:2px solid #ff5a4e;outline-offset:4px}
@media (prefers-reduced-motion: reduce){.g,.pc,.scrap,.prop,.mb-i,.pz,.jab .g,.lean .g,.hit .g,.keep .g,.match .g,.leanon .g,.lean .pc,.jab .pc,.match .pc,.leanon .pc,.hit .scrap{animation:none !important}}
"""


def ctl(text, handler, seed, rot, paper):
    return (
        f'<button class="ctl" onClick="{{{{{handler}}}}}" style="min-height: 44px; display: flex; align-items: center; background: none; border: 0; padding: 0; cursor: pointer">'
        f'<span class="strip" style="display: block; rotate: {rot}deg; filter: drop-shadow(0 4px 5px rgba(0,0,0,0.6))">'
        f'<span style="display: block; padding: 7px 13px 6px; background: {paper}; color: #161616; font-family: {BT}; font-size: 18px; line-height: 1; clip-path: {cut(seed, 4)}">{text}</span></span></button>'
    )


controls = (
    '<nav aria-label="Moves" style="position: absolute; left: 16px; top: 16px; display: flex; flex-direction: column; align-items: flex-start; gap: 2px">'
    + ctl("JAB", "jab", 711, -2, "#d0d0d0")
    + ctl("LEAN IN", "lean", 712, 1.5, "#bcbcbc")
    + ctl("TAKE A HIT", "hit", 713, -1, "#c8c8c8")
    + '<div style="height: 10px"></div>'
    + ctl("KEEP COOL", "keep", 716, 1, "#c4c4c4")
    + ctl("MATCHBOOK", "match", 717, -1.5, "#bfbfbf")
    + ctl("DÉJÀ VU", "dejavu", 718, 2, "#cacaca")
    + ctl("LEAN ON HIM", "leanon", 719, -1, "#c2c2c2")
    + "</nav>"
)
label = (
    '<div style="position: absolute; left: 548px; top: 842px; display: flex; flex-direction: column; align-items: flex-start; gap: 8px">'
    '<div style="transform: rotate(-2deg); filter: drop-shadow(0 4px 5px rgba(0,0,0,0.6))">'
    f'<h1 style="margin: 0; padding: 8px 16px 6px; background: #cfcfcf; color: #141414; font-family: {DL}; font-weight: 400; font-size: 34px; line-height: 1; letter-spacing: 1px; clip-path: {torn(714, ax=1.2, ay=9, step=6, sides="tb")}">Walt Kessler</h1></div>'
    '<div style="transform: rotate(3deg); margin-left: 14px; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.6))">'
    f'<p style="margin: 0; padding: 6px 12px 5px; background: #b6b6b6; color: #1a1a1a; font-family: {TS}; font-size: 15px; letter-spacing: 1px; clip-path: {cut(715, 4)}">[PRIVATE EYE]</p></div>'
    "</div>"
)
safelight = ('<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; '
             'background: radial-gradient(ellipse 70% 60% at 90% 4%, rgba(200,30,26,0.5) 0%, rgba(200,30,26,0.14) 45%, rgba(0,0,0,0) 72%)"></div>')

body = (
    backdrop(701)
    + f'<div aria-hidden="true" class="pz {{{{animClass}}}}" style="position: absolute; left: {SHIFT}px; top: 0; width: {W}px; height: {H}px">{puppet}</div>'
    + safelight + label + controls
)

html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Kessler, noir collage</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
{FONTS}body{{margin:0;background:#111111}}
{css}</style>
</helmet>
<div style="position: relative; width: {W}px; height: {H}px; overflow: hidden; background: #111111; font-family: {BT}; color: #e0e0e0">
{body}
{VIGNETTE}
{GRAIN}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{
componentWillUnmount() {{
if (this._t) clearTimeout(this._t);
}}
play(name, ms, neg) {{
if (this._t) clearTimeout(this._t);
if (!neg) this._last = name;
this.setState({{ anim: '' }});
requestAnimationFrame(() => {{
this.setState({{ anim: neg ? name + ' neg' : name }});
this._t = setTimeout(() => this.setState({{ anim: '' }}), ms);
}});
}}
renderVals() {{
const st = this.state || {{}};
return {{
animClass: st.anim || '',
jab: () => this.play('jab', 810),
lean: () => this.play('lean', 2060),
hit: () => this.play('hit', 960),
keep: () => this.play('keep', 2460),
match: () => this.play('match', 1960),
leanon: () => this.play('leanon', 1560),
dejavu: () => {{
const ms = {{ jab: 810, lean: 2060, hit: 960, keep: 2460, match: 1960, leanon: 1560 }};
const last = this._last || 'jab';
this.play(last, ms[last], true);
}}
}};
}}
}}
</script>
</body>
</html>
"""
html = gloom(html).replace("BONEPAPER", "#a89e89").replace("BONELIGHT", "#b8af9c").replace("BONEDARK", "#6e6656")
open(OUT, "w", encoding="utf-8").write(html)
print(len(html))
