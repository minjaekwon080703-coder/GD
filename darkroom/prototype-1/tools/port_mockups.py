#!/usr/bin/env python3
"""Lift the puppets, their animations and the backdrops out of the Design canvas
fight mockups into this prototype.

You only need this again if the mockups change. It reads

    <canvas>/Fight-street.dc.html
    <canvas>/Fight-interrogation.dc.html
    <canvas>/files.json            (blob id -> image file, as downloaded)
    <canvas>/Main.dc.html          (the title screen)

and writes, next to index.html:

    art/...        every image and font, under a readable name
    puppets.css    the three fonts, the three puppet rigs and the title screen's styles (generated)
    set.js         the backdrop and puppet markup for each fight, and the title screen (generated)

Run:  python3 tools/port_mockups.py <canvas folder> <puppets folder>
      (<puppets folder> is darkroom/puppets, for the opponents' piece names)
"""
import json, os, re, shutil, sys

CANVAS, PUPPETS = sys.argv[1], sys.argv[2]
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------- names
NAMES = {
    '31730a67': 'back/pier-fog', 'b1b9b92c': 'back/streetlamp', '55255766': 'back/planks',
    '70f46fee': 'back/studio-wall', '1a64fc34': 'kit/safelight',
    '6760d212': 'kit/lighter', 'ea56a26e': 'kit/notebook', 'cdd0ccc8': 'kit/clock-face',
    'fc0ff0c1': 'kit/clock-hour', '9d7fa22b': 'kit/clock-minute', '17ab6d0c': 'kit/envelope',
    '0f336f81': 'kit/matches', 'ca6e49f3': 'kit/spike',
    'd65e1671': 'cards/paper-newsprint', '17172bed': 'cards/paper-casefile', '8f5cd932': 'cards/paper-photo',
    'dd462231': 'cards/crumple', '042a2211': 'cards/dirty-low', 'a5738ecc': 'cards/dirty-high',
    'fd08ebad': 'cards/photo-runner', '87ab3eeb': 'cards/photo-bulb', 'b991e948': 'cards/photo-clock',
    '7ab5c621': 'cards/photo-pier', 'ec46b1a4': 'cards/photo-bulkhead', 'f0947fe9': 'cards/photo-chair',
    '4239cdb2': 'cards/photo-old-photo', 'f0d1da47': 'cards/photo-rain-wall', 'eafbb42f': 'cards/photo-turned-away',
    '1174012e': 'cards/photo-two-men', '67a0c732': 'cards/photo-bulb-sharp', '8f9d1410': 'cards/photo-bulb-dark',
    'ef7b5b07': 'cards/photo-lighter', '16ad7f8c': 'cards/photo-alley', '51c37cb4': 'cards/photo-matchbook',
    'febf042a': 'cards/cut-fist', '7f138dd4': 'cards/cut-pointing-hand',
    'd45d9f4b': 'title/tongs-and-tray', '10d510ac': 'title/bay-bridge', '2ae04450': 'title/clipping-photo',
    'ce5ef62c': 'fonts/boston-traffic', '51be6e4f': 'fonts/28-days-later', 'b3f69b1a': 'fonts/top-secret',
}
# Always copied, even if only the card code (not the mockup markup) points at them.
ALWAYS = [k for k, v in NAMES.items() if v.startswith(('cards/', 'kit/', 'fonts/'))]

files = json.load(open(os.path.join(CANVAS, 'files.json')))
by8 = {k[:8]: (k, v) for k, v in files.items()}
used = {}

def art_path(blob):
    """blob id -> 'art/...' path, remembering it so the file gets copied."""
    k8 = blob[:8]
    full, src = by8[k8]
    ext = os.path.splitext(src)[1]
    name = NAMES.get(k8) or ('misc/' + k8)
    used[k8] = (os.path.join(CANVAS, src), 'art/' + name + ext)
    return 'art/' + name + ext

def name_pieces(html, prefix, lookup=None):
    """Give every puppet piece a readable file name."""
    for m in re.finditer(r'<img class="(?:pc p-([\w-]+)|o-pc[^"]*)"\s+src="/_blob/(\w{32})"', html):
        k8 = m.group(2)[:8]
        if k8 in NAMES: continue
        piece = m.group(1) or (lookup or {}).get(m.group(2))
        if piece: NAMES[k8] = prefix + '/' + piece

def blobs_to_art(text):
    return re.sub(r'/_blob/(\w{32})', lambda m: art_path(m.group(1)), text)

# ---------------------------------------------------------------- css
def split_rules(css):
    """Top-level rules of a stylesheet as (prelude, body) pairs."""
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        depth, k = 1, j + 1
        while depth and k < n:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        out.append((css[i:j].strip(), css[j + 1:k - 1]))
        i = k
    return out

def scope(css, prefix, suffix=''):
    """Put `prefix` in front of every selector, so two rigs can't touch each other.
    With `suffix`, keyframe names get it too (they are global in a page)."""
    css = css.replace('<style>', '')
    if suffix:
        for nm in sorted(set(re.findall(r'@keyframes\s+([\w-]+)', css)), key=len, reverse=True):
            css = re.sub(r'(?<![\w.-])' + re.escape(nm) + r'(?![\w-])', nm + suffix, css)
    out = []
    for prelude, body in split_rules(css):
        if prelude.startswith('@font-face'):
            continue                                   # fonts are written once, below
        if prelude.startswith('@media'):
            out.append(prelude + '{' + scope(body, prefix) + '}')
        elif prelude.startswith('@'):
            out.append(prelude + '{' + body + '}')
        else:
            sels = [prefix + ' ' + s.strip() for s in prelude.split(',')]
            out.append(','.join(sels) + '{' + body + '}')
    return '\n'.join(out)

# ---------------------------------------------------------------- markup
def read(fn):
    s = open(os.path.join(CANVAS, fn)).read()
    styles = [m.group(1) for m in re.finditer(r'<style[^>]*>(.*?)</style>', s, re.S)]
    body = s[s.index('</helmet>') + 9:s.index('<script type="text/x-dc"')]
    return styles, body

def element_end(html, i):
    depth = 0
    for m in re.finditer(r'<div\b|</div>', html[i:]):
        depth += 1 if m.group(0) != '</div>' else -1
        if depth == 0: return i + m.end()
    raise ValueError('unbalanced markup')

def cut(body):
    """backdrop, Kessler, opponent (with its floor shadow), and the strip in front of his feet."""
    wraps = [m.start() for m in re.finditer(
        r'<div style="position: absolute; left: \d+px; top: \d+px; width: 800px; height: 960px', body)]
    k0, o0 = wraps
    k1, o1 = element_end(body, k0), element_end(body, o0)
    back = body[body.index('</h1>') + 5:k0].strip()
    kessler = body[k0:k1]
    opp = body[k1:o1].strip()
    rest = body[o1:].lstrip()
    front = rest[:rest.index('>') + 1] if rest.startswith('<img') else ''
    glow = re.search(r'<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply;[^>]*></div>', rest)
    return back, kessler, opp, front, (glow.group(0) if glow else '')

def clean(html):
    return re.sub(r'\s*\{\{\w+\}\}', '', html)

SETS = {'dock_thug': ('Fight-street.dc.html', 'thug', 'assets_thug.json', '-t'),
        'felix_moreau': ('Fight-interrogation.dc.html', 'moreau', 'assets_moreau.json', '-m')}

css_out, set_out = [], {}
for enemy, (fn, short, assets, suffix) in SETS.items():
    styles, body = read(fn)
    back, kessler, opp, front, glow = cut(body)
    lookup = {}
    p = os.path.join(PUPPETS, 'opponents', assets)
    if os.path.exists(p):
        for piece, blob in json.load(open(p)).items():
            if isinstance(blob, str): lookup[blob] = piece
    name_pieces(kessler, 'kessler')
    name_pieces(opp, short, lookup)
    if 'kessler' not in set_out:
        set_out['kessler'] = blobs_to_art(clean(kessler))
        fonts = re.findall(r'@font-face\{[^}]*\}', styles[0])
        css_out.append('/* GENERATED by tools/port_mockups.py from the Design canvas fight mockups. Do not edit by hand. */')
        css_out.append('\n'.join(blobs_to_art(f) for f in fonts))
        css_out.append('/* ---- Kessler ---- */\n' + blobs_to_art(scope(styles[0], '.rig-kessler')))
    css_out.append('/* ---- %s ---- */\n' % enemy + blobs_to_art(scope(styles[1], '.rig-' + short, suffix)))
    set_out[enemy] = {'rig': 'rig-' + short, 'back': blobs_to_art(back), 'opp': blobs_to_art(clean(opp)),
                      'front': blobs_to_art(front), 'glow': glow}

# ---------------------------------------------------------------- title screen
# The mockup moves its layers a little with the mouse. Here the same sums are
# written as CSS, driven by two numbers ui.js keeps up to date: --mx and --my
# (-1 = mouse at the left / top edge, 1 = right / bottom).
def drift(k, ky):
    return 'translate(calc(var(--mx) * %dpx), calc(var(--my) * %dpx))' % (-k, -ky)
TITLE_VALUES = {
    'roomT': drift(6, 4), 'lampT': drift(10, 7), 'titleT': drift(18, 10),
    'lineT': 'translate3d(calc(var(--mx) * -14px), calc(var(--my) * -9px), 0) '
             'rotateY(calc(24deg + var(--mx) * 3deg)) rotateX(calc(var(--my) * -2deg))',
    # the safelight at the mockup's own setting (0.4)
    'tissueA': '0.09', 'tissueB': '0.10', 'tissueC': '0.14', 'lampGlow': '0.36',
}
# What each strip of the menu does when clicked (see onClick in ui.js).
TITLE_MENU = {'NEW NIGHT': 'data-act="start"', 'SETTINGS': 'data-act="open" data-what="panel"'}

if os.path.exists(os.path.join(CANVAS, 'Main.dc.html')):
    styles, body = read('Main.dc.html')
    body = body[body.index('>', body.index('<div onMouseMove')) + 1:body.rindex('</div>')]
    body = re.sub(r'<sc-if.*?</sc-if>', '', body, flags=re.S)             # the grain: the game lays its own over everything
    body = re.sub(r'\{\{(\w+)\}\}', lambda m: TITLE_VALUES[m.group(1)], body)
    def strip_button(m):
        return m.group(1) + ' ' + TITLE_MENU.get(m.group(3), 'data-act="soon"') + m.group(2) + m.group(3)
    body = re.sub(r'(<button class="menu-btn[^"]*")([^>]*>.*?<span class="ink"[^>]*>)([A-Z ]+)', strip_button, body)
    rules = '\n'.join(l for l in scope(styles[0], '.ttl', '-ttl').split('\n')
                      if not l.startswith(('.ttl body', '.ttl a')))
    css_out.append('/* ---- title screen ---- */\n' + rules)
    set_out['title'] = blobs_to_art(body.strip())

for k8 in ALWAYS:
    art_path(by8[k8][0])

for src, dst in used.values():
    dst = os.path.join(OUT, dst)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)

open(os.path.join(OUT, 'puppets.css'), 'w').write('\n'.join(css_out) + '\n')
js = ('// GENERATED by tools/port_mockups.py from the Design canvas fight mockups. Do not edit by hand.\n'
      '// The backdrop and the paper puppets for each fight, as ready-made markup.\n'
      'var DARKROOM_SET = ' + json.dumps(set_out, indent=1) + ';\n')
open(os.path.join(OUT, 'set.js'), 'w').write(js)
print('files copied:', len(used))
print('unnamed:', sorted(v[1] for v in used.values() if '/misc/' in v[1]))
for k, v in set_out.items():
    print(k, len(v) if isinstance(v, str) else {a: len(b) for a, b in v.items()})
