#!/usr/bin/env python3
"""Lift the opponent puppets off the Design canvas boards (../art/boards/Puppet-*.dc.html)
into src/ui/rigs.ts (markup) and src/ui/rigs.css (joints and moves). Run from darkroom/game:

    python3 scripts/rigs.py

Nothing is redrawn: the markup, the joints and the moves are the boards' own, only renamed so
two puppets can stand on the same stage."""
import json, re, sys
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent
BOARDS = GAME.parent / 'art' / 'boards'
# board file -> (rig id, the characters on it)
PUPPETS = {
    'Puppet-hired-muscle': ('muscle', ['muscle']),
    'Puppet-pickpocket': ('pick', ['pick']),
    'Puppet-knife-man': ('knife', ['knife']),
    'Puppet-crooked-cop': ('cop', ['cop']),
    'Puppet-corner-boys': ('boys', ['boy1', 'boy2', 'boy3']),
    'Puppet-deacons-men': ('men', ['man1', 'man2']),
    'Puppet-the-choirboy': ('choir', ['choir']),
    'Puppet-vivian-lark-table': ('vivian', ['vivian_t']),
    'Puppet-lyle-whitcomb-table': ('whitcomb', ['whitcomb_t']),
    'Puppet-the-deacon-table': ('deacon', ['deacon_t']),
    'Puppet-moreau-table': ('moreau-t', ['moreau_t']),  # Dec 12: Moreau sits at the table like the other suspects  # his two guards on this board are not used: the bodyguards stay the Deacon's men
    'Puppet-random-nobody-table-1': ('nob1', ['nob1_t']),
    'Puppet-random-nobody-table-2': ('nob2', ['nob2_t']),
    'Puppet-random-nobody-table-3': ('nob3', ['nob3_t']),
    'Puppet-random-nobody-table-4': ('nob4', ['nob4_t']),
    'Puppet-random-nobody-table-5': ('nob5', ['nob5_t']),
    # the ending path (Dec 10, 2026)
    'Puppet-iron-mike-coyle': ('coyle', ['coyle']),  # the two dockhands drawn beside him on this board are not used: the dockhands board has its own four
    'Puppet-dockhands': ('dockhand', ['hand1', 'hand2', 'hand3', 'hand4']),
    'Puppet-mickey-shaw': ('shaw', ['shaw']),
    'Puppet-old-self': ('old-self', ['']),  # one character, drawn without a "pm" sheet: '' means the whole puppet
    'Puppet-old-self-table': ('old-self-t', ['']),
    # Dec 13: the washed-up boxer, a collage from five public-domain photos (puppets/opponents/rig_boxer.py)
    'Puppet-washed-up-boxer': ('boxer', ['']),
    'Puppet-collector': ('collector', ['']),
    'Puppet-the-torch': ('torch', ['']),
    'Puppet-the-cleaner': ('cleaner', ['']),
    'Puppet-vice-sergeant': ('vice', ['']),
    'Puppet-the-tail': ('tail', ['']),
    'Puppet-card-sharp': ('sharp', ['']),
    'Puppet-shutterbug': ('shutter', ['']),
    # Dec 22: more street enemies (puppets/opponents/new_faces_*.py)
    'Puppet-doorman': ('doorman', ['']),
    'Puppet-night-watchman': ('watchman', ['']),
    'Puppet-tall-man': ('tallman', ['']),
    'Puppet-half-of-the-tall-man': ('coathalf', ['']),
    'Puppet-dog-man': ('dogman', ['']),
    'Puppet-his-dog': ('dog', ['']),
    'Puppet-bookie': ('bookie', ['']),
    'Puppet-bagman': ('bagman', ['']),
    'Puppet-powder-man': ('powder', ['']),
    'Puppet-fence': ('fence', ['']),
    'Puppet-street-preacher': ('preacher', ['']),
    'Puppet-man-off-the-list': ('listman', ['']),
    # Dec 22: John's and Pruitt's own (puppets/opponents/own_*.py)
    'Puppet-temperance-man': ('temperance', ['']), 'Puppet-big-spender': ('spender', ['']), 'Puppet-bounty-man': ('bounty', ['']),
    'Puppet-bottle-thrower': ('bottles', ['']), 'Puppet-man-you-see-twice': ('twice', ['']),
    'Puppet-heckler': ('heckler', ['']), 'Puppet-windmill': ('windmill', ['']), 'Puppet-loudmouth': ('loudmouth', ['']),
    'Puppet-process-server': ('server', ['']), 'Puppet-old-client': ('client', ['']),
    # ... and Ray's and Nora's
    'Puppet-patrolman-russo': ('russo', ['']), 'Puppet-bogus-cop': ('bogus', ['']), 'Puppet-internal-affairs-man': ('iaman', ['']),
    'Puppet-sergeant': ('sergeant', ['']), 'Puppet-rookie': ('rookie', ['']), 'Puppet-palooka': ('palooka', ['']),
    'Puppet-deadbeat': ('deadbeat', ['']), 'Puppet-old-money': ('oldmoney', ['']), 'Puppet-card-dealer': ('dealer', ['']),
    'Puppet-card-banker': ('banker', ['']), 'Puppet-card-lookout': ('lookout', ['']), 'Puppet-rival-bookkeeper': ('rivalbook', ['']),
    'Puppet-man-in-the-wet-coat': ('wetcoat', ['']),
}
SCALE = 0.44          # the same scale as the dock heavy on the fight screen
SCALES = {}  # per-puppet size, when one stands too tall for the move slip
FEET_X, FEET_Y = 965, 497.2  # where the feet stand on the 1280 x 720 stage


def blocks(css):
    """Split a stylesheet into (head, body) pairs, keeping nested braces together."""
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        depth, k = 1, j + 1
        while depth and k < n:
            depth += css[k] == '{'; depth -= css[k] == '}'; k += 1
        out.append((css[i:j].strip(), css[j + 1:k - 1]))
        i = k
    return out


def element(html, start):
    """The whole <div>...</div> that opens at start."""
    depth, i = 0, start
    for m in re.finditer(r'<div\b|</div>', html[start:]):
        depth += 1 if m.group(0) != '</div>' else -1
        if depth == 0: return html[start:start + m.end()]
    raise ValueError('unclosed div')


def convert(name, rig, chars):
    src = (BOARDS / f'{name}.dc.html').read_text()
    moves = {m: int(ms) for m, ms in re.findall(r"this\.play\('([\w-]+)', (\d+)\)", src)}
    css_in = src[src.index('<style>') + 7:src.index('</style>')]
    scope = f'.rig-{rig}'
    frames = [h.split()[1] for h, _ in blocks(css_in) if h.startswith('@keyframes')]
    def rename(text):
        for f in sorted(frames, key=len, reverse=True):
            text = re.sub(rf'(?<![\w-]){re.escape(f)}(?![\w-])', f'{f}--{rig}', text)
        return text
    css = [f'/* ---- {name} ---- */']
    for head, body in blocks(css_in):
        if head.startswith('@font-face') or head == 'body' or '.ctl' in head or '.strip' in head: continue
        if head.startswith('@keyframes'):
            css.append(f'@keyframes {head.split()[1]}--{rig}{{{body}}}')
        elif head.startswith('@property'):
            css.append(f'{head}{{{body}}}')
        elif head.startswith('@media'):
            inner = ''.join(f'{scoped(h, scope, moves)}{{{rename(b)}}}' for h, b in blocks(body))
            css.append(f'{head}{{{inner}}}')
        else:
            css.append(f'{scoped(head, scope, moves)}{{{rename(body)}}}')
    css.append(f'@media (prefers-reduced-motion: reduce){{{scope} .pz,{scope} .pz *{{animation:none !important}}}}')

    SCALE = SCALES.get(rig, globals()['SCALE'])
    pz = element(src, src.rindex('<div', 0, src.index('class="pz')))
    inner = pz[pz.index('>') + 1:-6]
    inner = re.sub(r'\{\{[^}]*\}\}', '', inner).replace('../blobs/', 'blobs/')
    files = set(re.findall(r'blobs/([0-9a-f]{32}\.webp)', inner))
    out = {}
    for c in chars:
        if c:
            # each character sits in its own "pm" sheet; anything outside the sheets is shared
            pms = [element(inner, m.start()) for m in re.finditer(r'<div[^>]*class="pm"', inner)]
            mine = next(p for p in pms if f'g-{c}-root' in p)
            rest = inner
            for p in pms: rest = rest.replace(p, '')
            style = re.search(r'style="([^"]*)"', mine).group(1)
            left = float(re.search(r'left: (-?[\d.]+)px', style).group(1)); top = float(re.search(r'top: (-?[\d.]+)px', style).group(1))
            rx, ry = map(float, re.search(rf'\.g-{c}-root\{{transform-origin:([\d.]+)px ([\d.]+)px', css_in).groups())
            flip = False
        else:
            # one character with no sheet (his old self): the whole puppet, its root is .g-root, and the board may mirror it
            mine, rest = inner, ''
            style = re.search(r'style="([^"]*)"', pz).group(1)
            left = float(re.search(r'left: (-?[\d.]+)', style).group(1)); top = float(re.search(r'top: (-?[\d.]+)', style).group(1))
            rx, ry = map(float, re.search(r'\.g-root\{transform-origin:([\d.]+)px ([\d.]+)px', css_in).groups())
            stage = re.search(r'class="\{\{stageClass\}\}" style="([^"]*)"', src)
            flip = bool(stage and 'scaleX(-1)' in stage.group(1))
        x = FEET_X - (rx + left) * SCALE; y = FEET_Y - (ry + top) * SCALE
        if flip: x = FEET_X + (rx + left) * SCALE
        tf = f'scale({-SCALE}, {SCALE})' if flip else f'scale({SCALE})'
        out[c] = (f'<div style="position: absolute; left: {x:.1f}px; top: {y:.1f}px; width: 800px; height: 960px; transform: {tf}; transform-origin: 0 0; pointer-events: none">'
                  f'<div aria-hidden="true" class="o-pz" style="position: absolute; left: 0; top: 0; width: 800px; height: 960px">'
                  f'<div class="pz" style="position: absolute; left: 0; top: 0; width: 800px; height: 960px">{mine}{rest}</div></div></div>')
    return '\n'.join(css), out, moves, files


def scoped(head, scope, moves):
    parts = []
    for sel in head.split(','):
        sel = sel.strip()
        m = re.match(r'\.([\w-]+)(?=[ .])', sel)
        if m and m.group(1) in moves: sel = f'.mv-{m.group(1)}{sel[m.end():]}'
        parts.append(f'{scope} {sel}')
    return ','.join(parts)


def main():
    css_all, rigs, used = ['/* Generated by scripts/rigs.py from the Design canvas puppet boards: do not edit by hand. */'], {}, set()
    for name, (rig, chars) in PUPPETS.items():
        css, out, moves, files = convert(name, rig, chars)
        css_all.append(css); used |= files
        rigs[rig] = {'rig': f'rig-{rig}', 'who': [out[c] for c in chars], 'moves': moves}
    (GAME / 'src/ui/rigs.css').write_text('\n'.join(css_all) + '\n')
    ts = ('// Opponent puppets lifted from the Design canvas boards (generated by scripts/rigs.py: do not edit by hand).\n/* eslint-disable */\n'
          'export interface BoardRig { rig: string; who: string[]; moves: Record<string, number> }\n'
          f'export const RIGS: Record<string, BoardRig> = {json.dumps(rigs, indent=1)};\n'
          f'export const RIG_FILES: string[] = {json.dumps(sorted(used))};\n')
    (GAME / 'src/ui/rigs.ts').write_text(ts)
    for rig, r in rigs.items(): print(rig, len(r['who']), 'puppet(s)', r['moves'])
    print(len(used), 'images')


if __name__ == "__main__":
    sys.exit(main())
