#!/usr/bin/env python3
"""Lift the screen boards (../art/boards/Screen-*.dc.html) into the game. Run from darkroom/game:

    python3 scripts/screens.py

Each board is a 1280 x 720 template with {{values}}, <sc-if> and <sc-for>. The markup and the
styles are copied as they are (styles are scoped to .scr-<name> so two screens can't clash);
the game fills in the values (src/ui/screens/*.ts) through src/ui/tpl.ts.
Writes src/ui/boards.gen.ts and src/ui/boards.gen.css."""
import json, re, sys
from pathlib import Path
from rigs import blocks, element

GAME = Path(__file__).resolve().parent.parent
BOARDS = GAME.parent / 'art' / 'boards'
# board file -> (screen id, text swaps that turn the mockup's fixed sample text into values)
SCREENS = {
    'Screen-reward': 'reward',
    'Screen-stops': 'stops',
    'Screen-deck': 'deck',
    'Screen-case-board': 'case',
    'Screen-dawn-and-call': 'dawn',
    'Screen-pause-settings-endings': 'pause',
}
PATCH_FILE = Path(__file__).resolve().parent / 'screen_patches.json'


def swap(text, pairs):
    """Each old text must be there exactly once."""
    for old, new in pairs:
        assert text.count(old) == 1, f'found {text.count(old)} times: {old[:70]}'
        text = text.replace(old, new)
    return text


def block(text, start_marker):
    """The whole element that starts at the marker."""
    return element(text, text.index(start_marker))


def fix_reward(t):
    # the clue slip, the memory card and the mini boss's drop are fixed sample text on the board
    t = swap(t, [
        ('[MEANS]</div><div style="margin-top: 5px', '{{clueTag}}</div><div style="margin-top: 5px'),
        ('Moreau had the fixer and the negatives that night.', '{{clueText}}'),
        ('<img src="{{k.src}}" alt="">', '<sc-if value="{{k.src}}"><img src="{{k.src}}" alt=""></sc-if><sc-if value="{{k.tag}}"><span class="kp-tag grey">{{k.tag}}</span></sc-if>'),
        ('<sc-if value="{{ hasDrop }}">', '<sc-if value="{{ hasDrop }}"><sc-if value="{{dropTag}}"><div class="loot {{dropFly}}" style="position: absolute; left: 1010px; top: 440px; --tx: -780px; --ty: -380px"><span class="kp-tag grey" style="position: static; display: block">{{dropTag}}</span></div></sc-if><sc-if value="{{dropSrc}}">'),
        ('<img src="blobs/381b9c3d6eca393a0b2b80b3cb227727.webp" alt="Coyle’s cargo hook, a keepsake he dropped"', '<img src="{{dropSrc}}" alt="A keepsake he dropped"'),
        ('CARGO HOOK</span></div></div></div></sc-if>', '{{dropName}}</span></div></div></div></sc-if></sc-if>'),
    ])
    t = swap(t, [
        ('<img class="strip" src="blobs/025d53969ac0479fea9bfab5577ceb05.webp"', '<img class="strip" src="{{skySrc}}"'),
        ('<img class="strip" src="blobs/8ff30a0a0f742a46d90c9338bb2a411a.webp"', '<img class="strip" src="{{roomSrc}}"'),
    ])
    red = block(t, '<div aria-hidden="true" style="position: absolute; left: 40px; top: 60px; width: 420px')
    t = t.replace(red, '<sc-if value="{{red}}">' + red + '</sc-if>')
    a = t.index('<sc-if value="{{ hasMemory }}">'); b = t.index('</sc-if>', t.index('[NEW MEMORY]')) + 8
    m = swap(t[a:b], [
        ('<sc-if value="{{ hasMemory }}">', '<sc-for list="{{ mems }}" as="m">'),
        ('left: 110px; top: 312px', 'left: {{m.x}}px; top: {{m.y}}px'),
        ('[0]', '[{{m.cost}}]'), ('SMALL LIE', '{{m.name}}'), ('blobs/c2a5b54976c2480c82ec153b64124c65.webp', '{{m.art}}'),
        ('[MEANS]', '{{m.tag}}'), ('[LOOP 1]', '[LOOP {{m.loop}}]'), ('Cancel or tear down Small lie. 12 damage. Burn.', '{{m.text}}'),
    ])
    return t[:a] + m[:-8] + '</sc-for>' + t[b:]


def fix_deck(t):
    first = block(t, '<div class="mem bone"')
    a = t.index(first); b = t.index('<div aria-hidden="true" style="position: absolute; left: 620px; top: 584px')
    m = swap(first, [
        ('Memory: Not So Small, joins Moreau', '{{m.aria}}'), ('left: 190px', 'left: {{m.x}}px'), ('rotate: -3deg', 'rotate: {{m.r}}deg'),
        ('NOT SO SMALL', '{{m.name}}'), ('blobs/c2a5b54976c2480c82ec153b64124c65.webp', '{{m.art}}'), ('[MEANS]', '{{m.tag}}'),
        ('[LOOP 2]', '{{m.loop}}'), ('Moreau</div></div>', '{{m.who}}</div></div>'),
    ])
    t = t[:a] + '<sc-for list="{{ mems }}" as="m">' + m + '</sc-for>\n' + t[b:]
    # the game's own card goes in at its own size, and deals out only when the screen opens
    return swap(t, [('<div class="sc">{{c.v}}</div>', '{{c.v}}'), ('class="dk fan {{c.cls}}"', 'class="dk {{c.cls}}"')])


def fix_stops(t):
    # the strip for flipping through the mockup is not part of the game
    mock = block(t, '<div role="group" aria-label="Mockup: pick a stop"')
    t = t.replace(mock, '')
    # the two keepsakes on the pawn shop wall are whichever two he has tonight
    for blob, width, val in (('cdd0ccc8a4830a15941ea2795dab60a7', '74px', 'watchBody'), ('ea56a26e528ce2698b112a85270ea9fc', '104px', 'bookBody')):
        t, n = re.subn(rf'<img src="blobs/{blob}\.webp" alt="" aria-hidden="true" style="position: absolute; left: 0px; top: 0px; width: {width}[^>]*>', '{{' + val + '}}', t)
        assert n == 1
    t = swap(t, [
        ('class="ks" onClick="{{buyWatch}}"', 'class="ks {{watchCls}}" onClick="{{buyWatch}}"'), ('class="ks" onClick="{{buyBook}}"', 'class="ks {{bookCls}}" onClick="{{buyBook}}"'),
        ('POCKET WATCH</span>', '{{watchName}}</span>'), ('NOTEBOOK</span>', '{{bookName}}</span>'),
        ('<span class="ledge-name">{{it.label}}</span>', '<span class="ledge-name">{{it.label}}</span>{{it.peek}}'),
        ('Moreau. Opens with the small lie, every time. Then he fusses with the trays.', '{{gossipText}}'),
        ('[SMALL LIE]', '{{gossipA}}'), ('[FUSS WITH THE TRAYS]', '{{gossipB}}'),
        ('[HEAT {{heat0}}]', '{{heat0}}'),
    ])
    assert t.count('[$30]') == 2
    t = t.replace('[$30]', '{{watchPrice}}', 1).replace('[$30]', '{{bookPrice}}', 1)
    # the keepsake thread shows what you really carry
    a = t.index('<div aria-hidden="true" style="position: absolute; left: 66px; top: -4px;')
    b = t.index('<div style="position: absolute; left: 214px; top: 62px;')
    return t[:a] + '{{thread}}' + t[b:]


def fix_dawn(t):
    # the reel's frames are the stops of the night that just ended
    first = True
    while '<div class="fr">' in t:
        el = block(t, '<div class="fr">')
        t = t.replace(el, '{{frames}}' if first else '', 1)
        first = False
    # the hand on the receiver is the playable's own (Kessler's is the board's)
    return swap(t, [('width: 2214px; padding-left: 40px; --from: -1430px; --to: 510px', 'width: {{reelW}}px; padding-left: 40px; --from: {{reelFrom}}px; --to: {{reelTo}}px'),
                    ('class="rec {{recCls}}" src="blobs/fa68b6f30851a9d6136108d303dcd673.webp" alt="His hand holding the telephone receiver"', 'class="rec {{recCls}}" src="{{recSrc}}" alt="A hand holding the telephone receiver"')])


def fix_pause(t):
    # the notebook's left page is the night so far
    t = swap(t, [
        ('[LOOP 4]', '[LOOP {{loop}}]'), ('[2:47 A.M.]', '{{time}}'), ('[HEAT 3]', '[HEAT {{heat}}]'),
        ('3. Moreau, the pub. Two lies caught.<br>4. Street fight, the Docks. Won.<br>5. Flashback. Scene 3.', '{{logLines}}'),
        ("There's a man up in the Hills who still develops late. Ask him what he pasted.", '{{hint}}'),
    ])
    slip = block(t, '<div style="position: absolute; left: 266px; top: 440px; width: 320px; padding: 12px 14px; background: #191919;')
    t = t.replace(slip, '<sc-if value="{{ hasHint }}">' + slip)
    t, k = re.subn(r'(<span class="pin" style="left: 420px; top: 436px">\s*</span>)', r'\1</sc-if>', t)
    assert k == 1
    # the three strips that did nothing on the mockup
    assert t.count('onClick="{{nop}}"') == 3
    for name in ('toDeck', 'toCase', 'quit'):
        t = t.replace('onClick="{{nop}}"', 'onClick="{{' + name + '}}"', 1)
    # the gallery needs its own way back (the mockup's strip did that)
    a = t.index('<sc-if value="{{ isEndings }}">'); b = t.index('<sc-if value="{{ lifted }}">', a)
    back = ('<button class="st-b " onClick="{{back}}" style="left: 1150px; top: 660px; rotate: -1deg; z-index: 3">'
            '<span class="st-in" style="clip-path: polygon(1.8% 1.9%, 50% 2.1%, 99.2% 3.5%, 98.9% 50%, 99.7% 99.7%, 50% 98.4%, 1.3% 94.4%, 1.4% 50%)">BACK</span></button>')
    return t[:b] + back + t[b:]


def fix_case(t):
    # the stamps and scraps on the prints come from the memory cards you hold
    t = swap(t, [('[LOOP 5] [STAGE 2]', '[LOOP {{loop}}]'), ('Small lie: caught', '{{lie_moreau}}'), ('Smooth lie: caught', '{{lie_whitcomb}}')])
    for who, old in (('vivian', '[1 MEMORY]'), ('moreau', '[2 MEMORIES]'), ('whitcomb', '[1 MEMORY]')):
        assert old in t
        t = t.replace(old, '{{mem_' + who + '}}', 1)
    t = swap(t, [('[NOT SAVED]', ''), ('[CAUGHT]', '')])
    for who in ('moreau', 'whitcomb'):
        scrap = block(t, t[t.rindex('<div class="lie"', 0, t.index('{{lie_' + who + '}}')):t.index('{{lie_' + who + '}}')])
        t = t.replace(scrap, '<sc-if value="{{ lie_' + who + ' }}">' + scrap + '</sc-if>')
    # what earlier loops taught, and the Flashback count, are not kept by the game yet
    t, k = re.subn(r'<div[^>]*class="note bone"[^>]*>[^<]*</div>', '', t)
    assert k == 8, k
    # the step stamp ran off the right edge
    t = swap(t, [('left: 1000px; top: 540px; width: 240px; z-index: 3', 'right: 30px; top: 540px; z-index: 3; text-align: right')])
    return t


FIXES = {'reward': fix_reward, 'deck': fix_deck, 'stops': fix_stops, 'dawn': fix_dawn, 'pause': fix_pause, 'case': fix_case}


def scope_sel(head, scope):
    out = []
    for sel in head.split(','):
        sel = sel.strip()
        out.append(scope if sel in ('body', ':root') else f'{scope} {sel}')
    return ','.join(out)


def convert(name, sid, patches):
    src = (BOARDS / f'{name}.dc.html').read_text()
    css_in = src[src.index('<style>') + 7:src.index('</style>')]
    scope = f'.scr-{sid}'
    frames = [h.split()[1] for h, _ in blocks(css_in) if h.startswith('@keyframes')]
    def rename(text):
        for f in sorted(frames, key=len, reverse=True):
            text = re.sub(rf'(?<![\w-]){re.escape(f)}(?![\w-])', f'{f}--{sid}', text)
        return text.replace('../blobs/', '/blobs/')
    css = [f'/* ---- {name} ---- */']
    for head, body in blocks(css_in):
        if head.startswith('@font-face') or head == 'body': continue
        if head.startswith('@keyframes'): css.append(f'@keyframes {head.split()[1]}--{sid}{{{body}}}')
        elif head.startswith('@property'): css.append(f'{head}{{{body}}}')
        elif head.startswith('@media'):
            css.append(f'{head}{{' + ''.join(f'{scope_sel(h, scope)}{{{rename(b)}}}' for h, b in blocks(body)) + '}')
        else: css.append(f'{scope_sel(head, scope)}{{{rename(body)}}}')
    body = src[src.index('</helmet>') + 9:src.index('</x-dc>')]
    root = element(body, body.index('<div'))
    inner = root[root.index('>') + 1:-6]
    inner = re.sub(r'<h1 style="position: absolute; width: 1px[^>]*>.*?</h1>', '', inner, flags=re.S)  # the hidden page title; a visible heading stays
    inner = re.sub(r'<p style="position: absolute; width: 1px[^>]*>.*?</p>', '', inner, flags=re.S)
    inner = re.sub(r'<div class="lbl"[^>]*>\[MOCKUP\]</div>', '', inner)
    inner = re.sub(r'<sc-for list="\{\{ scs \}\}".*?</sc-for>', '', inner, flags=re.S)
    inner = re.sub(r' hint-placeholder-(val|count)="[^"]*"', '', inner)
    inner = inner.replace('../blobs/', 'blobs/')
    inner = re.sub(r'<div style="[^"]*">\[MOCKUP\]</div>', '', inner)
    inner = re.sub(r'<sc-for list="\{\{ froms \}\}".*?</sc-for>', '', inner, flags=re.S)
    # the boards draw a small sample card by hand; the game has its own card, so each one becomes a single value
    while True:
        m = re.search(r'<div class="fc \{\{([\w.]+)\.pcls\}\}"', inner)
        if not m: break
        el = element(inner, m.start())
        inner = inner.replace(el, '{{' + m.group(1) + '}}')
    for old, new in patches:
        assert inner.count(old) == 1, f'{name}: patch text found {inner.count(old)} times: {old[:60]}'
        inner = inner.replace(old, new)
    if sid in FIXES: inner = FIXES[sid](inner)
    files = set(re.findall(r'blobs/([0-9a-f]{32}\.\w+)', inner + '\n'.join(css)))
    return '\n'.join(css), inner, files


def main():
    patches = json.loads(PATCH_FILE.read_text()) if PATCH_FILE.exists() else {}
    css_all, tpl, used = ['/* Generated by scripts/screens.py from the Design canvas screen boards: do not edit by hand. */'], {}, set()
    for name, sid in SCREENS.items():
        css, inner, files = convert(name, sid, patches.get(sid, []))
        css_all.append(css); tpl[sid] = inner; used |= files
        keys = sorted(set(re.findall(r'\{\{ ?([\w.]+) ?\}\}', inner)))
        print(sid, len(inner), 'bytes,', len(keys), 'values')
    (GAME / 'src/ui/boards.gen.css').write_text('\n'.join(css_all) + '\n')
    (GAME / 'src/ui/boards.gen.ts').write_text(
        '// Screen templates lifted from the Design canvas boards (generated by scripts/screens.py: do not edit by hand).\n/* eslint-disable */\n'
        f'export const BOARD: Record<string, string> = {json.dumps(tpl, indent=1)};\n'
        f'export const BOARD_FILES: string[] = {json.dumps(sorted(used))};\n')
    print(len(used), 'images')


if __name__ == '__main__':
    sys.exit(main())
