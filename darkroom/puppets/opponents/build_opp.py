"""Builds an opponent's puppet board in the handled-paper finish.
Usage: python3 build_opp.py thug|moreau [out.html]
Reads rig_<name>.py, out_<name>/pieces.json and assets_<name>.json (piece -> /_blob/ id, plus bg_skyline, bg_lamp)."""
import importlib
import json
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from collage_helpers import torn, cut, blob, gloom
from fonts import FONTS, BT, DL, TS

CH = sys.argv[1]
R = importlib.import_module("rig_" + CH)
M = json.load(open(os.path.join(HERE, f"out_{CH}", "pieces.json")))
B = json.load(open(os.path.join(HERE, f"assets_{CH}.json")))
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, f"{CH}.dc.html")
W, H = R.W, R.H
G = R.STAND
SHIFT = 56   # the puppet stands right of centre, so the space in front of him (the left) is free for his moves

GRAIN = (
    f'<svg aria-hidden="true" width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="position: absolute; left: 0; top: 0; pointer-events: none; opacity: 0.16; mix-blend-mode: overlay">'
    '<filter id="ngrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"></feTurbulence>'
    f'<feColorMatrix type="saturate" values="0"></feColorMatrix></filter><rect width="{W}" height="{H}" filter="url(#ngrain)"></rect></svg>'
)
VIGNETTE = '<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 78% 72% at 52% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.66) 100%)"></div>'


def news(left, top, w, rot, sd, head, size, body=True):
    lines = "".join('<div style="height: 2px; margin: 5px 0; background: #3a3a3a"></div>' for _ in range(7))
    return (
        f'<div aria-hidden="true" style="position: absolute; left: {left}px; top: {top}px; width: {w}px; transform: rotate({rot}deg); filter: drop-shadow(0 6px 8px rgba(0,0,0,0.7))">'
        f'<div style="box-sizing: border-box; padding: 10px 14px 12px; background: #a9a9a9; clip-path: {torn(sd, ax=2.2, ay=3, step=5)}">'
        f'<div style="font-family: {DL}; font-size: {size}px; line-height: 0.95; color: #141414; letter-spacing: 1px">{head}</div>'
        + (f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 6px">' + "".join(f"<div>{lines}</div>" for _ in range(3)) + "</div>" if body else "")
        + "</div></div>")


def backdrop(seed):
    card = '<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 70% 60% at 55% 35%, #1c1c1c 0%, #0c0c0c 100%)"></div>'
    street = (f'<div aria-hidden="true" style="position: absolute; left: -20px; top: 876px; width: 860px; height: 110px; background: #0a0a0a; clip-path: {torn(seed + 3, ax=0, ay=12, step=4, sides="t")}"></div>'
              f'<div aria-hidden="true" style="position: absolute; left: {250 + SHIFT}px; top: 908px; width: 340px; height: 30px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,0.9), rgba(0,0,0,0))"></div>')
    if CH == "thug":
        # the waterfront at night: the foggy city strip, the streetlamp on the other side from Kessler's, wet street
        return (card
                + f'<img aria-hidden="true" src="/_blob/{B["bg_skyline"]}" alt="" style="position: absolute; left: 30px; top: 64px; width: 760px; height: 420px; transform: rotate(2deg) scaleX(-1); filter: drop-shadow(0 10px 12px rgba(0,0,0,0.75))">'
                + f'<img aria-hidden="true" src="/_blob/{B["bg_lamp"]}" alt="" style="position: absolute; left: 22px; top: 300px; width: 230px; height: 440px; transform: rotate(-3deg); filter: drop-shadow(0 10px 12px rgba(0,0,0,0.75))">'
                + news(24, 650, 280, 3, seed + 5, "DOCK STRIKE<br>TURNS UGLY", 30)
                + f'<div aria-hidden="true" style="position: absolute; left: 260px; top: -60px; width: 300px; height: 240px; background: #d42a22; opacity: 0.12; clip-path: {blob(seed + 1, n=26, jit=0.2)}"></div>'
                + street)
    # Moreau's studio, developing late: black card, a sagging string with two prints, the safelight's red tissue
    s = ('<svg aria-hidden="true" width="800" height="200" style="position: absolute; left: 0; top: 70px">'
         '<path d="M -10 30 Q 400 120 810 40" fill="none" stroke="#5a5a5a" stroke-width="1.6"></path></svg>')
    return (card
            + f'<div aria-hidden="true" style="position: absolute; left: 470px; top: -90px; width: 420px; height: 360px; background: #d42a22; opacity: 0.26; clip-path: {blob(seed + 1, n=30, jit=0.2)}"></div>'
            + f'<div aria-hidden="true" style="position: absolute; left: 560px; top: -40px; width: 260px; height: 220px; background: #d42a22; opacity: 0.2; clip-path: {blob(seed + 2, n=24, jit=0.24)}"></div>'
            + s
            + news(96, 130, 170, -5, seed + 5, "ABRAMS TO<br>DIE AT DAWN", 22)
            + news(560, 150, 150, 6, seed + 6, "LATE EDITION", 18, body=False)
            + '<div aria-hidden="true" style="position: absolute; left: 170px; top: 116px; width: 8px; height: 24px; background: #6c6c6c; box-shadow: 0 2px 2px rgba(0,0,0,0.7)"></div>'
            + '<div aria-hidden="true" style="position: absolute; left: 624px; top: 126px; width: 8px; height: 24px; background: #6c6c6c; box-shadow: 0 2px 2px rgba(0,0,0,0.7)"></div>'
            + news(30, 660, 250, 3, seed + 7, "COURIER EDITOR<br>SLAIN", 26)
            + street)


def img(name, cls=""):
    i = M[name]
    return (f'<img class="pc {cls}" src="/_blob/{B[name]}" alt="" '
            f'style="left: {i["x"]}px; top: {i["y"]}px; width: {i["w"]}px; height: {i["h"]}px">')


def brad(p):
    return f'<div class="brad" style="left: {p[0] - 4:.1f}px; top: {p[1] - 4:.1f}px"></div>'


def build(node, parent=None, extra=None):
    """node = (group, [piece names and child nodes]); a joint's fastener sits on whichever piece is on top there"""
    name, items = node
    pieces = [x for x in items if isinstance(x, str)]
    html = ""
    after_own = ""
    if name not in R.JOINTS_SKIP and name not in R.BRAD_IN_PARENT:
        after_own = brad(R.GROUPS[name][1])
    for x in items:
        if isinstance(x, str):
            html += img(x, R.CLASSES.get(x, ""))
            if x == pieces[-1]:
                html += after_own + "".join(brad(R.GROUPS[c][1]) for c in R.BRAD_IN_PARENT if R.GROUPS[c][0] == name)
        else:
            html += build(x, name, extra)
    html += (extra or {}).get(name, "")
    return f'<div class="g g-{name}">{html}</div>'


# damage: torn red paper scraps burst off his head on a hit (and on cracking)
rnd = random.Random(77 + R.SEED)
scraps = ""
hx, hy = R.N[0], R.N[1] - 70
for k in range(9):
    ang = rnd.uniform(-1.4, 0.8)   # they fly back and up, away from his front (he faces left)
    dist = rnd.uniform(70, 160)
    dx, dy = dist * math.cos(ang), dist * math.sin(ang)
    s = rnd.uniform(8, 17)
    scraps += (
        f'<div class="scrap" style="left: {hx + rnd.uniform(-10, 16):.0f}px; top: {hy + rnd.uniform(-12, 16):.0f}px; '
        f'width: {s:.0f}px; height: {s * rnd.uniform(0.6, 1.1):.0f}px; --dx: {dx:.0f}px; --dy: {dy:.0f}px; --r: {rnd.uniform(-260, 260):.0f}deg; '
        f'animation-delay: {rnd.uniform(0, 0.08):.2f}s; background: {"#d42a22" if k % 3 else "#b3201a"}; clip-path: {blob(900 + k + R.SEED, n=9, jit=0.45)}"></div>')

EXTRA = {}
if CH == "moreau":
    # the lie: a scrap of red paper that pops by his mouth and cracks in two
    lx, ly = R.N[0] - 112, R.N[1] - 104
    crack = "polygon(0 0, 52% 0, 46% 22%, 56% 40%, 44% 60%, 54% 78%, 48% 100%, 0 100%)"
    crack2 = "polygon(52% 0, 100% 0, 100% 100%, 48% 100%, 54% 78%, 44% 60%, 56% 40%, 46% 22%)"
    bub = f"clip-path: {blob(777, n=16, jit=0.12)}"
    EXTRA["head"] = (
        f'<div class="fib" style="left: {lx}px; top: {ly}px">'
        f'<div class="fib-h fib-a" style="clip-path: {crack}"><div style="position: absolute; inset: 0; background: #d42a22; {bub}"></div></div>'
        f'<div class="fib-h fib-b" style="clip-path: {crack2}"><div style="position: absolute; inset: 0; background: #d42a22; {bub}"></div></div></div>'
    )
    EXTRA["gl"] = (f'<div class="glint" style="left: {R.EYE_R[0] + 2:.1f}px; top: {R.EYE_R[1] - 11:.1f}px"></div>'
                   f'<div class="glint g2" style="left: {R.EYE_L[0] - 4:.1f}px; top: {R.EYE_L[1] - 9:.1f}px"></div>')

puppet = build(R.TREE, extra=EXTRA) + f'<div class="scraps">{scraps}</div>'

origin = "".join(f".g-{n}{{transform-origin:{p[0]}px {p[1]}px;rotate:{G.get(n, 0)}deg}}\n" for n, (par, p) in R.GROUPS.items())


def kf(name, frames, lift=True):
    out = []
    for fr in frames:
        pct, r, t = fr
        g0 = None
        extra = ""
        if lift and name.split("-", 1)[0] not in ("i",):
            n = name.split("-", 1)[1]
            # paper in motion: a piece's shadow grows as it swings away from what's under it
            d = abs(r - G.get(n, 0)) if n != "root" else 0
            extra = f";--lift:{min(7.0, d * 0.09):.1f}px"
        out.append(f"{pct}{{rotate:{r}deg" + (f";translate:{t}" if t else "") + extra + "}")
    return f"@keyframes {name}{{{''.join(out)}}}\n"


def frames(keys, root=None, groups=None):
    """keys: [(pct, POSE)] -> per-group frames; root: [(pct, translate)]"""
    spec = {}
    for n in (groups or R.GROUPS):
        if n == "root":
            continue
        vals = [(pct, P.get(n, 0)) for pct, P in keys]
        if all(abs(v - G.get(n, 0)) < 0.01 for _, v in vals):
            continue
        spec[n] = [(pct, v, None) for pct, v in vals]
    if root:
        spec["root"] = [(pct, 0, t) for pct, t in root]
    return spec


S = R.STAND
css = origin
for n, (fr, dur, delay) in R.IDLE.items():
    css += kf(f"i-{n}", fr, lift=False) + f".g-{n}{{animation:i-{n} {dur} ease-in-out {delay} infinite}}\n"
for act, (keys, root, dur, ease) in R.MOVES.items():
    for n, fr in frames(keys, root).items():
        css += kf(f"{act}-{n}", fr) + f".{act} .g-{n}{{animation:{act}-{n} {dur} {ease} 1}}\n"
css += R.EXTRA_CSS
css += """
@property --lift{syntax:'<length>';inherits:true;initial-value:0px}
.g{position:absolute;left:0;top:0;width:800px;height:960px;pointer-events:none}
.pc{position:absolute;display:block;filter:drop-shadow(0.5px 1.2px 0 rgba(6,6,6,0.95)) drop-shadow(0 calc(3px + var(--lift)) calc(3px + var(--lift) * 1.3) rgba(0,0,0,0.72))}
.pc-seam{filter:drop-shadow(0 calc(var(--lift) * 0.8) calc(var(--lift) * 1.3) rgba(0,0,0,0.6))}
.brad{position:absolute;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 32%, #b4b4b4 0, #7a7a7a 30%, #3c3c3c 62%, #161616 100%);box-shadow:0 1px 2px rgba(0,0,0,0.85), inset 0 0 0 0.6px rgba(20,20,20,0.9)}
.brad::after{content:'';position:absolute;left:3.4px;top:1.6px;width:1.2px;height:4.8px;background:#2a2a2a;border-radius:1px}
.scraps{position:absolute;inset:0}
.scrap{position:absolute;opacity:0;filter:drop-shadow(0 2px 2px rgba(0,0,0,0.6))}
.hit .scrap,.crack .scrap{animation:scrap .8s cubic-bezier(.15,.7,.3,1) 1 both}
@keyframes scrap{0%{opacity:0;translate:0 0;rotate:0deg}12%{opacity:1}70%{opacity:1}100%{opacity:0;translate:var(--dx) var(--dy);rotate:var(--r)}}
.ctl:hover .strip{translate:0 -3px}.strip{transition:translate .15s ease-out}
.ctl:focus-visible{outline:2px solid #ff5a4e;outline-offset:4px}
@media (prefers-reduced-motion: reduce){.g,.pc,.scrap,.fib,.fib-h,.glint,.prop{animation:none !important}}
"""


def ctl(text, handler, seed, rot, paper):
    return (
        f'<button class="ctl" onClick="{{{{{handler}}}}}" style="min-height: 44px; display: flex; align-items: center; background: none; border: 0; padding: 0; cursor: pointer">'
        f'<span class="strip" style="display: block; rotate: {rot}deg; filter: drop-shadow(0 4px 5px rgba(0,0,0,0.6))">'
        f'<span style="display: block; padding: 7px 13px 6px; background: {paper}; color: #161616; font-family: {BT}; font-size: 18px; line-height: 1; clip-path: {cut(seed, 4)}">{text}</span></span></button>')


papers = ("#d0d0d0", "#bcbcbc", "#c8c8c8")
controls = ('<nav aria-label="Moves" style="position: absolute; right: 18px; top: 16px; display: flex; flex-direction: column; align-items: flex-end; gap: 2px">'
            + "".join(ctl(lbl, h, 811 + k + R.SEED, (-2, 1.5, -1)[k % 3], papers[k % 3]) for k, (lbl, h, ms) in enumerate(R.BUTTONS))
            + "</nav>")
label = (
    '<div style="position: absolute; left: 22px; top: 838px; display: flex; flex-direction: column; align-items: flex-start; gap: 8px">'
    '<div style="transform: rotate(-2deg); filter: drop-shadow(0 4px 5px rgba(0,0,0,0.6))">'
    f'<h1 style="margin: 0; padding: 8px 16px 6px; background: #cfcfcf; color: #141414; font-family: {DL}; font-weight: 400; font-size: 34px; line-height: 1; letter-spacing: 1px; clip-path: {torn(714 + R.SEED, ax=1.2, ay=9, step=6, sides="tb")}">{R.TITLE}</h1></div>'
    '<div style="transform: rotate(3deg); margin-left: 14px; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.6))">'
    f'<p style="margin: 0; padding: 6px 12px 5px; background: #b6b6b6; color: #1a1a1a; font-family: {TS}; font-size: 15px; letter-spacing: 1px; clip-path: {cut(715 + R.SEED, 4)}">{R.TAG}</p></div>'
    "</div>")
safelight = ('<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; '
             f'background: radial-gradient(ellipse 70% 60% at 90% 4%, rgba(200,30,26,{0.5 if CH == "moreau" else 0.32}) 0%, rgba(200,30,26,0.12) 45%, rgba(0,0,0,0) 72%)"></div>')
body = (backdrop(701 + R.SEED)
        + f'<div aria-hidden="true" class="pz {{{{animClass}}}}" style="position: absolute; left: {SHIFT}px; top: 0; width: {W}px; height: {H}px">{puppet}</div>'
        + safelight + label + controls)
handlers = "\n".join(f"{h}: () => this.play('{h}', {ms})," for (_, h, ms) in R.BUTTONS)

html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{R.TITLE}, puppet</title>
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
play(name, ms) {{
if (this._t) clearTimeout(this._t);
this.setState({{ anim: '' }});
requestAnimationFrame(() => {{
this.setState({{ anim: name }});
this._t = setTimeout(() => this.setState({{ anim: '' }}), ms);
}});
}}
renderVals() {{
const st = this.state || {{}};
return {{
animClass: st.anim || '',
{handlers}
}};
}}
}}
</script>
</body>
</html>
"""
html = gloom(html)
open(OUT, "w", encoding="utf-8").write(html)
print(OUT, len(html))
