"""Shared paper-collage helpers for the Darkroom mockups."""
import math
import random
import re as _re

def torn(seed, ax=1.6, ay=3.0, step=7.0, sides="trbl"):
    """clip-path polygon with torn edges, in % of the box."""
    r = random.Random(seed)
    pts = []

    def run(n_from, n_to):
        vals = []
        v = n_from
        while v < n_to:
            vals.append(v)
            v += step * r.uniform(0.55, 1.45)
        return vals

    for x in run(0, 100):
        pts.append((x, r.uniform(0, ay) if "t" in sides else 0))
    for y in run(0, 100):
        pts.append((100 - (r.uniform(0, ax) if "r" in sides else 0), y))
    for x in run(0, 100):
        pts.append((100 - x, 100 - (r.uniform(0, ay) if "b" in sides else 0)))
    for y in run(0, 100):
        pts.append(((r.uniform(0, ax) if "l" in sides else 0), 100 - y))
    return "polygon(" + ", ".join(f"{x:.1f}% {y:.1f}%" for x, y in pts) + ")"


def cut(seed, j=2.5):
    """Scissor-cut quad: straight edges, slightly off-square corners."""
    r = random.Random(seed)
    c = [(r.uniform(0, j), r.uniform(0, j)), (100 - r.uniform(0, j), r.uniform(0, j)),
         (100 - r.uniform(0, j), 100 - r.uniform(0, j)), (r.uniform(0, j), 100 - r.uniform(0, j))]
    return "polygon(" + ", ".join(f"{x:.1f}% {y:.1f}%" for x, y in c) + ")"


def blob(seed, n=26, jit=0.16):
    """Torn tissue-paper blob (rough ellipse) in % of its box."""
    r = random.Random(seed)
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1 - r.uniform(0, jit)
        pts.append((50 + 50 * k * math.cos(a), 50 + 50 * k * math.sin(a)))
    return "polygon(" + ", ".join(f"{x:.1f}% {y:.1f}%" for x, y in pts) + ")"


def jag(points, seed, step=26, amp=4.5):
    """SVG path through polygon points, every edge torn."""
    r = random.Random(seed)
    out = []
    n = len(points)
    for i in range(n):
        (x1, y1), (x2, y2) = points[i], points[(i + 1) % n]
        L = math.hypot(x2 - x1, y2 - y1)
        k = max(1, int(L / step))
        nx, ny = -(y2 - y1) / L, (x2 - x1) / L
        for s in range(k):
            t = s / k
            d = 0 if s == 0 else r.uniform(-amp, amp)
            out.append((x1 + (x2 - x1) * t + nx * d, y1 + (y2 - y1) * t + ny * d))
    return "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in out) + " Z"


def chip(letter, font, size, ink, paper, rot, seed, pad="4px 9px", extra=""):
    return (
        f'<span style="display: inline-block; transform: rotate({rot}deg); filter: drop-shadow(0 4px 5px rgba(0,0,0,0.6)){extra}">'
        f'<span style="display: block; padding: {pad}; background: {paper}; color: {ink}; font-family: {font}; '
        f'font-size: {size}px; line-height: 1; clip-path: {cut(seed, 4)}">{letter}</span></span>'
    )


def tape(left, top, w, rot, seed):
    return (
        f'<div style="position: absolute; left: {left}px; top: {top}px; width: {w}px; height: 16px; '
        f'background: rgba(226,212,176,0.62); transform: rotate({rot}deg); '
        f'clip-path: {torn(seed, ax=3, ay=0, step=12, sides="lr")}"></div>'
    )



def _keep(r, g, b):
    return r >= 150 and r > 2 * g and r > 2 * b

def _grey(r, g, b):
    return round(0.2126 * r + 0.7152 * g + 0.0722 * b)

def _lift(y):
    # gloom: no true black, no bright white
    return round(18 + y * 0.8)

def _mute(r, g, b):
    # pull the red halfway to grey and dim it, so it reads as dusty safelight red
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    k, d = 0.5, 0.9
    return tuple(max(0, min(255, round((y + (c - y) * k) * d))) for c in (r, g, b))

def _hex(m):
    h = m.group(1)
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    if _keep(r, g, b):
        return "#%02x%02x%02x" % _mute(r, g, b)
    y = _lift(_grey(r, g, b))
    return "#%02x%02x%02x" % (y, y, y)

def _rgba(m):
    r, g, b = int(m.group(2)), int(m.group(3)), int(m.group(4))
    a = m.group(5)
    if _keep(r, g, b):
        r, g, b = _mute(r, g, b)
        if a:
            a = ",%.2f" % (float(a.strip(", ")) * 0.65)
        return f"{m.group(1)}({r},{g},{b}{a})"
    if (r, g, b) == (0, 0, 0):
        return m.group(0)
    y = _lift(_grey(r, g, b))
    return f"{m.group(1)}({y},{y},{y}{a})"


def gloom(html):
    html = _re.sub(r"#([0-9a-fA-F]{6})\b", _hex, html)
    html = _re.sub(r"(rgba?)\((\d+),\s*(\d+),\s*(\d+)((?:,\s*[\d.]+)?)\)", _rgba, html)
    return html
