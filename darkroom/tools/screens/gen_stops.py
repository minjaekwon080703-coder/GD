#!/usr/bin/env python3
"""Builds Screen-stops.dc.html: the nine stop screens of Darkroom (first person at the counter).
Usage: gen_stops.py canvas|repo OUT  (canvas: /_blob/<id> urls; repo: ../blobs/<id>.webp)"""
import glob, json, os, random, sys

BLOBS = '/home/claude/gd/darkroom/art/blobs'
MODE = sys.argv[1]
OUT = sys.argv[2]
FONTS = {'bt': 'ce5ef62ca2fe6f88d771be8429a4dbf5', 'dl': '51be6e4f21e6ecefb34df48805c5ee32', 'ts': 'b3f69b1ad8b68795d61ed740e48f7965'}


def B(prefix):
    f = glob.glob(os.path.join(BLOBS, prefix + '*'))
    assert len(f) == 1, prefix
    name = os.path.basename(f[0])
    if MODE == 'canvas':
        return '/_blob/' + name.split('.')[0]
    return '../blobs/' + name


def FONT(k):
    return ('/_blob/' + FONTS[k]) if MODE == 'canvas' else ('../fonts/' + FONTS[k] + '.ttf')


rnd = random.Random(7)


def torn(n=8, j=2.2, seed=None):
    r = random.Random(seed) if seed is not None else rnd
    pts = []
    for i in range(n + 1):
        pts.append((100 * i / n, r.uniform(0, j)))
    for i in range(1, n + 1):
        pts.append((100 - r.uniform(0, j * 0.8), 100 * i / n))
    for i in range(1, n + 1):
        pts.append((100 - 100 * i / n, 100 - r.uniform(0, j)))
    for i in range(1, n):
        pts.append((r.uniform(0, j * 0.8), 100 - 100 * i / n))
    return 'polygon(' + ', '.join('%.2f%% %.2f%%' % p for p in pts) + ')'


def scrap():
    return 'polygon(%.1f%% %.1f%%, 50%% %.1f%%, %.1f%% %.1f%%, %.1f%% 50%%, %.1f%% %.1f%%, 50%% %.1f%%, %.1f%% %.1f%%, %.1f%% 50%%)' % (
        rnd.uniform(0, 2), rnd.uniform(0, 6), rnd.uniform(0, 3), rnd.uniform(98, 100), rnd.uniform(0, 6), rnd.uniform(98, 100),
        rnd.uniform(98, 100), rnd.uniform(94, 100), rnd.uniform(97, 100), rnd.uniform(0, 2), rnd.uniform(94, 100), rnd.uniform(0, 2))


EDGE_ST = torn(10, 3.0, 11)
EDGE_IN = 'polygon(0.6% 0.4%, 99.5% 0%, 100% 99.6%, 0% 100%)'
EDGE_BO = 'polygon(0.6% 0.4%, 50% 0%, 99.5% 0.3%, 100% 50%, 98.4% 58%, 99.6% 66%, 98.2% 75%, 99.7% 83%, 98.5% 91%, 99.4% 99.3%, 80% 98.2%, 60% 99.6%, 40% 98.4%, 20% 99.5%, 0.4% 98.6%, 0% 50%)'

ART = {
    'jab': '5ef4014d', 'leanin': '5c1bfa7b', 'keepcool': 'd4f21c6f', 'matchbook': 'c2a5b549', 'dejavu': '750eb4a8',
    'leanon': 'da9c76e4', 'hook': '9576a0c8', 'body': 'a301c031', 'oldphoto': '1ceef19f', 'lamp': '6305467f',
    'brace': 'e105526f', 'grudge': 'd0805ae1', 'cheap': 'd6835d60', 'wound': 'a6e51dee', 'uppercut': 'fdf4ea73',
    'guard': 'e2a78f4a', 'rhythm': '795f577c', 'hotel': '6c8aef1b', 'lettalk': 'c14475f1', 'cross': '985aab2e',
    'scar': 'e680da79', 'breaking': '0ccd2f46', 'oldnews': '270051ea', 'chips': '5001c4fc', 'dossier': '173575aa',
    'smoke': '49de921c', 'bribe': 'a68fc049', 'corner': 'dfc41348', 'regret': '7aa10fcf',
}
ART = {k: B(v) for k, v in ART.items()}


# ---------- card data (Card pool.md; starting deck from Gameplay.md) ----------
def seg(*parts):
    out = []
    for p in parts:
        if isinstance(p, tuple):
            out.append({'t': '', 'n': str(p[0]), 'u': str(p[1])})
        else:
            out.append({'t': p, 'n': '', 'u': ''})
    return out


CARDS = {
    'jab': dict(name='JAB', paper='np', side='st', type='STRIKE', cost=1, segs=seg('6 damage.')),
    'leanin': dict(name='LEAN IN', paper='np', side='in', type='PRESSURE', cost=1, segs=seg('6 damage to Composure.')),
    'keepcool': dict(name='KEEP COOL', paper='np', side='bo', type='CALM', cost=1, segs=seg('Prevent 6 minutes this turn.')),
    'matchbook': dict(name='MATCHBOOK', paper='np', side='in', type='EVIDENCE', cost=1, tag='MEANS', segs=seg('4 damage. If the shown move is a Means lie, cancel it and deal +8.')),
    'dejavu': dict(name='DEJA VU', paper='np', side='bo', type='ECHO', cost=1, segs=seg('Next turn, replay the last card you played this turn.')),
    'leanon': dict(name='LEAN ON HIM', paper='np', side='bo', type='STRIKE', cost=0, dirty=True, segs=seg('10 damage.')),
    'hook': dict(name='HOOK', paper='np', side='st', type='STRIKE', cost=1, segs=seg((5, 7), ' damage. Dazed ', (1, 2), '.')),
    'body': dict(name='BODY SHOT', paper='np', side='st', type='STRIKE', cost=1, segs=seg((6, 8), ' damage. Winded ', (1, 2), '.')),
    'oldphoto': dict(name='OLD PHOTO', paper='np', side='in', type='EVIDENCE', cost=1, tag='MEANS', segs=seg((6, 8), ' damage. If the shown move is a Means lie, cancel it and deal +', (10, 12), '.')),
    'lamp': dict(name='BRIGHT LAMP', paper='np', side='in', type='PRESSURE', cost=1, segs=seg((4, 6), ' damage. Sweating ', (1, 2), '.')),
    'brace': dict(name='BRACE', paper='np', side='bo', type='CALM', cost=1, costUp=2, segs=seg('Prevent ', (10, 22), ' minutes.')),
    'grudge': dict(name='GRUDGE', paper='cf', side='st', type='STRIKE', cost=4, kw='HOLD', segs=seg((22, 28), ' damage. Costs 1 less for every 15 minutes lost this fight.')),
    'cheap': dict(name='CHEAP SHOT', paper='np', side='st', type='STRIKE', cost=0, dirty=True, segs=seg((6, 9), ' damage. Draw 1.')),
    'wound': dict(name='WOUND', paper='np', side='', type='', cost=None, wound=True, segs=seg('')),
    'uppercut': dict(name='UPPERCUT', paper='np', side='st', type='STRIKE', cost=2, segs=seg('14 damage.'), price=6),
    'guard': dict(name='GUARD UP', paper='cf', side='st', type='HABIT', cost=1, segs=seg('Whenever you play a Strike, prevent 2 minutes this turn.'), price=9),
    'rhythm': dict(name='RHYTHM', paper='ph', side='st', type='HABIT', cost=1, segs=seg('The third Strike you play each turn deals double damage.'), price=18),
    'hotel': dict(name='HOTEL REGISTER', paper='np', side='in', type='EVIDENCE', cost=1, tag='OPPORTUNITY', segs=seg('6 damage. If the shown move is an Opportunity lie, cancel it and deal +10.')),
    'lettalk': dict(name='LET HIM TALK', paper='cf', side='in', type='PRESSURE', cost=1, segs=seg('The shown move becomes a lie with the suspect’s usual clue tag.')),
    'cross': dict(name='CROSS EXAMINE', paper='cf', side='in', type='PRESSURE', cost=1, segs=seg('3 damage, 3 times.')),
    'scar': dict(name='SCAR TISSUE', paper='ph', side='st', type='HABIT', cost=1, segs=seg('Wounds can be played for 0. They deal 8 damage, then Burn.')),
    'breaking': dict(name='BREAKING POINT', paper='ph', side='in', type='PRESSURE', cost=4, kw='BURN', segs=seg('Damage equal to the Composure the suspect has lost this fight, +10.')),
}
UPGRADABLE = {'hook', 'body', 'oldphoto', 'lamp', 'brace', 'grudge', 'cheap'}
for k, c in CARDS.items():
    c['art'] = ART[k]
    c['key'] = k

DECK = ['jab', 'jab', 'jab', 'jab', 'leanin', 'leanin', 'keepcool', 'keepcool', 'keepcool', 'matchbook', 'dejavu', 'leanon',
        'hook', 'body', 'oldphoto', 'lamp', 'brace', 'grudge', 'cheap', 'wound', 'wound']

STOPS = [
    ('pawn', 'PAWN SHOP'), ('diner', 'DINER'), ('chapel', 'CHAPEL'), ('doctor', 'DOCTOR'), ('gym', 'GYM'),
    ('dark', 'DARKROOM'), ('evid', 'EVIDENCE ROOM'), ('booth', 'QUIET BOOTH'), ('pub', 'PUB')]

LINES = {
    'pawn': 'Everything in the window belonged to somebody who needed the money more. The man in the cage sells what he hears the same way.',
    'diner': 'Java that’s been on since noon and a counterman who doesn’t talk. Close to perfect.',
    'chapel': 'Candles, and a quiet you could cut. I keep my hat on. Old habit.',
    'doctor': 'He doesn’t ask how it happened. That’s why I come here.',
    'gym': 'Sweat and liniment. The heavy bag never did anything to me, but it’s here.',
    'dark': 'Red light, trays, the smell of fixer. I never had the patience for this work.',
    'evid': 'Shelves of other people’s worst nights, in boxes. I sign for nothing.',
    'booth': 'A booth at the back and nobody asking. I let the street forget me.',
    'pub': 'Sailors, smoke, and a piano nobody asked for. I’ve had worse offices.',
}
LEANON_LINE = 'I leave something on the rail by the candles. It isn’t worth anything. I’ve carried it a long time. Walking out, my hands feel like somebody else’s. I mind that less than I’d have thought.'

FULL = {'pawn': 'PAWN SHOP', 'diner': 'ALL NIGHT DINER', 'chapel': 'CHAPEL', 'doctor': 'DOCTORS BACK ROOM', 'gym': 'BOXING GYM',
        'dark': 'DARKROOM', 'evid': 'EVIDENCE ROOM', 'booth': 'QUIET BOOTH', 'pub': 'PUB'}
DATA = dict(full=FULL, cards=CARDS, deck=DECK, upg=sorted(UPGRADABLE), lines=LINES, leanon=LEANON_LINE,
            stops=[s[0] for s in STOPS], names={s[0]: s[1] for s in STOPS},
            edges={'st': EDGE_ST, 'in': EDGE_IN, 'bo': EDGE_BO, '': torn(8, 4.5, 3)})


# ---------- markup helpers ----------
def stamp(text, size=16, rot=0, color='#151515', extra=''):
    return f'<span style="font-family: \'Top Secret\', \'Courier New\', monospace; font-size: {size}px; line-height: 1; color: {color}; display: inline-block; transform: rotate({rot}deg); opacity: 0.92; white-space: nowrap{extra}">{text}</span>'


def paper_tag(inner, x, y, rot=0, w=None, bg='#a4a4a4', pad='5px 9px 3px', extra_style=''):
    ws = f'width: {w}px; box-sizing: border-box; ' if w else ''
    return (f'<div style="position: absolute; left: {x}px; top: {y}px; transform: rotate({rot}deg); filter: drop-shadow(0 4px 5px rgba(0,0,0,0.65)){extra_style}">'
            f'<div style="{ws}padding: {pad}; background: {bg}; clip-path: {scrap()}">{inner}</div></div>')


def strip_btn(label, onclick, x, y, rot=0, aria=None, extra_cls='', price=None, hole_label=False):
    a = f' aria-label="{aria}"' if aria else ''
    ptag = ''
    if price is not None:
        ptag = f'<span class="tie">{stamp(price, 14)}</span>'
    return (f'<button class="st-b {extra_cls}" onClick="{{{{{onclick}}}}}"{a} style="left: {x}px; top: {y}px; rotate: {rot}deg">'
            f'<span class="st-in" style="clip-path: {scrap()}">{label}</span>{ptag}</button>')


def full_card(v):
    """A full-size card (168x252) bound to loop/val name v."""
    return f'''<div class="fc {{{{{v}.pcls}}}}" style="clip-path: {{{{{v}.edge}}}}">
<div class="fc-cost"><sc-if value="{{{{{v}.hasCost}}}}" hint-placeholder-val="{{{{ true }}}}"><span class="{{{{{v}.costOldCls}}}}">[{{{{{v}.cost}}}}]</span><sc-if value="{{{{{v}.costUpShow}}}}" hint-placeholder-val="{{{{ false }}}}"> <span class="rs">[{{{{{v}.costUp}}}}]</span></sc-if></sc-if></div>
<div class="fc-name">{{{{{v}.name}}}}</div>
<sc-if value="{{{{{v}.plus}}}}" hint-placeholder-val="{{{{ false }}}}"><div class="fc-plus">[+]</div></sc-if>
<div class="fc-win"><img src="{{{{{v}.art}}}}" alt="" class="{{{{{v}.artCls}}}}"><sc-if value="{{{{{v}.hasTag}}}}" hint-placeholder-val="{{{{ false }}}}"><span class="fc-tag">[{{{{{v}.tag}}}}]</span></sc-if></div>
<div class="fc-type">{{{{{v}.type}}}}</div>
<sc-if value="{{{{{v}.hasKw}}}}" hint-placeholder-val="{{{{ false }}}}"><div class="fc-kw">[{{{{{v}.kw}}}}]</div></sc-if>
<div class="fc-rules"><sc-for list="{{{{{v}.segs}}}}" as="g" hint-placeholder-count="3"><span>{{{{g.t}}}}</span><sc-if value="{{{{g.num}}}}" hint-placeholder-val="{{{{ false }}}}"><span class="{{{{g.ocls}}}}">{{{{g.n}}}}</span><sc-if value="{{{{g.up}}}}" hint-placeholder-val="{{{{ false }}}}"><span class="rs">{{{{g.u}}}}</span></sc-if></sc-if></sc-for></div>
<sc-if value="{{{{{v}.isFile}}}}" hint-placeholder-val="{{{{ false }}}}"><div class="fc-file">FILE NO ______ DATE ______</div></sc-if>
</div>'''


def small_print(v):
    return f'''<button class="sp {{{{{v}.cls}}}}" onClick="{{{{{v}.pick}}}}" aria-label="{{{{{v}.aria}}}}" aria-pressed="{{{{{v}.on}}}}" style="left: {{{{{v}.x}}}}px; top: {{{{{v}.y}}}}px; rotate: {{{{{v}.r}}}}deg"><span class="sp-p {{{{{v}.pcls}}}}"><img src="{{{{{v}.art}}}}" alt=""><span class="sp-n">{{{{{v}.name}}}}</span><sc-if value="{{{{{v}.plus}}}}" hint-placeholder-val="{{{{ false }}}}"><span class="sp-plus">[+]</span></sc-if></span></button>'''


def img(src, x, y, w, h, rot=0, alt='', extra='', cls=''):
    c = f' class="{cls}"' if cls else ''
    a = f'alt="{alt}"' if alt else 'alt="" aria-hidden="true"'
    return f'<img{c} src="{src}" {a} style="position: absolute; left: {x}px; top: {y}px; width: {w}px; height: {h}px; transform: rotate({rot}deg); {extra}">'


def torn_print(src, x, y, w, h, rot=0, alt='', fit='cover', pos='50% 50%', filt='', seed=None, border=True, extra=''):
    cp = torn(9, 1.6, seed)
    b = 'background: #9a9a9a; padding: 5px;' if border else ''
    a = f'alt="{alt}"' if alt else 'alt="" aria-hidden="true"'
    return (f'<div style="position: absolute; left: {x}px; top: {y}px; width: {w}px; height: {h}px; transform: rotate({rot}deg); filter: drop-shadow(0 10px 12px rgba(0,0,0,0.85)){extra}">'
            f'<div style="width: 100%; height: 100%; box-sizing: border-box; {b} clip-path: {cp}"><img src="{src}" {a} style="display: block; width: 100%; height: 100%; object-fit: {fit}; object-position: {pos}; {filt}"></div></div>')


def counter(src, y=468, h=104, filt='', pos='50% 50%', alt=''):
    return (f'<div style="position: absolute; left: -20px; top: {y}px; width: 1320px; height: {h}px; filter: drop-shadow(0 -6px 10px rgba(0,0,0,0.8))">'
            f'<img src="{src}" alt="{alt}" style="display: block; width: 100%; height: 100%; object-fit: cover; object-position: {pos}; clip-path: {torn(30, 6, 5)}; {filt}"></div>')


def keeper(head, torso, hx, hy, hw, hh, tx, ty, tw, th, alt, flip=False, hands=True):
    fl = ' scaleX(-1)' if flip else ''
    hand = B('075822')
    hs = ''
    if hands:
        hs = (f'<img src="{hand}" alt="" style="position: absolute; left: {tx + 20}px; top: {ty + th - 70}px; width: 62px; height: 95px; transform: rotate(-12deg) scaleY(-1); filter: drop-shadow(0 4px 4px rgba(0,0,0,0.8))">'
              f'<img src="{hand}" alt="" style="position: absolute; left: {tx + tw - 84}px; top: {ty + th - 70}px; width: 62px; height: 95px; transform: rotate(12deg) scale(-1,-1); filter: drop-shadow(0 4px 4px rgba(0,0,0,0.8))">')
    return (f'<div class="keeper" role="img" aria-label="{alt}" style="position: absolute; left: 0; top: 0; width: 1280px; height: 560px">'
            f'<div class="k-body"><img src="{torso}" alt="" style="position: absolute; left: {tx}px; top: {ty}px; width: {tw}px; height: {th}px; filter: brightness(0.92) drop-shadow(0 8px 10px rgba(0,0,0,0.85)); transform: rotate(0deg){fl}">'
            f'<div class="k-head" style="position: absolute; left: {hx}px; top: {hy}px; width: {hw}px; height: {hh}px; transform-origin: 50% 90%"><img src="{head}" alt="" style="width: 100%; height: 100%; filter: drop-shadow(0 6px 6px rgba(0,0,0,0.85))"></div>'
            f'{hs}</div>'
            # the low lamp: a pool of light on the hands and counter, the head left dark
            f'<div aria-hidden="true" style="position: absolute; left: {tx - 120}px; top: {ty + 40}px; width: {tw + 240}px; height: {th + 60}px; background: radial-gradient(ellipse 50% 46% at 50% 92%, rgba(150,150,150,0.20), rgba(150,150,150,0) 70%); pointer-events: none"></div>'
            f'</div>')


# ---------- build the page ----------
H = []
add = H.append
GRAIN = '<svg aria-hidden="true" width="1280" height="720" viewBox="0 0 1280 720" style="position: absolute; left: 0; top: 0; pointer-events: none; opacity: 0.14; mix-blend-mode: overlay"><filter id="sgrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"></feTurbulence><feColorMatrix type="saturate" values="0"></feColorMatrix></filter><rect width="1280" height="720" filter="url(#sgrain)"></rect></svg>'

TEX = B('d65e1671')

CSS = f'''
@font-face{{font-family:'Boston Traffic';src:url({FONT('bt')}) format('truetype');font-display:swap}}
@font-face{{font-family:'28 Days Later';src:url({FONT('dl')}) format('truetype');font-display:swap}}
@font-face{{font-family:'Top Secret';src:url({FONT('ts')}) format('truetype');font-display:swap}}
body{{margin:0;background:#0e0e0e}}
.grey{{background:#a4a4a4 url({TEX}) center/cover}}
.st-b{{position:absolute;padding:0;border:0;background:none;cursor:pointer;min-height:44px;display:flex;align-items:center;gap:6px;transition:translate .15s ease-out;filter:drop-shadow(0 4px 5px rgba(0,0,0,0.7))}}
.st-b:hover,.st-b:focus-visible{{translate:0 -3px}}
.st-b:focus-visible{{outline:2px solid #b4b4b4;outline-offset:4px}}
.st-in{{display:block;padding:9px 12px 6px;background:#a4a4a4;font-family:'Boston Traffic','Courier New',monospace;font-size:14px;letter-spacing:1px;color:#161616;white-space:nowrap}}
.st-b.lit .st-in{{background:#c4c4c4}}
.st-b.off{{opacity:.38;cursor:default}}
.st-b.off:hover{{translate:0 0}}
.tie{{display:block;padding:4px 6px 2px;background:#8f8f8f;clip-path:polygon(8% 0,100% 6%,96% 100%,0 92%)}}
.mk{{position:absolute;padding:0;border:0;background:none;cursor:pointer;min-height:30px}}
.mk span{{display:block;padding:5px 7px 3px;background:#5e5e5e;font-family:'Boston Traffic','Courier New',monospace;font-size:10px;letter-spacing:1px;color:#141414;white-space:nowrap;transition:translate .15s}}
.mk.on span{{background:#b4b4b4}}
.mk:hover span,.mk:focus-visible span{{translate:0 -2px;background:#8a8a8a}}
.mk.on:hover span{{background:#b4b4b4}}
.mk:focus-visible{{outline:2px solid #b4b4b4;outline-offset:2px}}
.sp{{position:absolute;padding:0;border:0;background:none;cursor:pointer;width:66px;height:94px;transition:translate .18s ease-out,scale .18s;filter:drop-shadow(0 4px 4px rgba(0,0,0,0.75))}}
.sp:hover,.sp:focus-visible{{translate:0 -10px}}
.sp:focus-visible{{outline:2px solid #b4b4b4;outline-offset:3px}}
.sp.sel{{translate:0 -18px;scale:1.06}}
.sp.dim{{opacity:.34;cursor:default}}
.sp.dim:hover{{translate:0 0}}
.sp.gone{{opacity:0;pointer-events:none;translate:0 -40px;transition:opacity .4s,translate .4s}}
.sp-p{{display:block;width:66px;height:94px;box-sizing:border-box;padding:4px;position:relative}}
.sp-p img{{display:block;width:58px;height:41px;object-fit:cover}}
.sp-n{{display:block;margin-top:4px;font-family:'28 Days Later','Courier New',monospace;font-size:8.5px;line-height:10px;color:#1b1b1b;text-align:left;word-break:break-word}}
.sp-plus{{position:absolute;right:3px;bottom:3px;font-family:'Top Secret','Courier New',monospace;font-size:10px;color:#151515}}
.pp-np{{background:#8f8f8f url({TEX}) center/cover}}
.pp-cf{{background:#adadad}}
.pp-ph{{background:#353535;box-shadow:inset 0 0 0 3px #9a9a9a}}
.pp-ph .sp-n,.pp-ph .sp-plus{{color:#b2b2b2}}
.pp-dirty{{box-shadow:inset 0 0 0 3px rgba(122,36,32,0.55),inset 0 0 9px 4px rgba(122,36,32,0.35)}}
.pp-ph.pp-dirty{{box-shadow:inset 0 0 0 3px #9a9a9a,inset 0 0 9px 6px rgba(122,36,32,0.45)}}
.pp-wound{{background:#868686 url({TEX}) center/cover;filter:contrast(.9)}}
.fc{{position:relative;width:168px;height:252px;box-sizing:border-box;padding:0;overflow:hidden}}
.fc-cost{{position:absolute;left:8px;top:8px;font-family:'Top Secret','Courier New',monospace;font-size:17px;color:#151515;white-space:nowrap}}
.fc-name{{position:absolute;left:44px;top:10px;right:8px;font-family:'28 Days Later','Courier New',monospace;font-size:14px;line-height:15px;color:#151515}}
.fc-plus{{position:absolute;right:6px;top:30px;font-family:'Top Secret','Courier New',monospace;font-size:18px;color:#151515;transform:rotate(-8deg)}}
.fc-win{{position:absolute;left:10px;top:44px;width:148px;height:104px;overflow:hidden;background:#222}}
.fc-win img{{width:100%;height:100%;object-fit:cover;display:block}}
.fc-win img.soft{{filter:blur(1.2px) contrast(.85)}}
.fc-tag{{position:absolute;right:4px;top:4px;font-family:'Top Secret','Courier New',monospace;font-size:11px;color:#efefef;background:rgba(10,10,10,0.55);padding:2px 4px}}
.fc-type{{position:absolute;left:10px;top:154px;font-family:'Boston Traffic','Courier New',monospace;font-size:10px;letter-spacing:1px;color:#1b1b1b}}
.fc-kw{{position:absolute;right:10px;top:152px;font-family:'Top Secret','Courier New',monospace;font-size:11px;color:#151515}}
.fc-rules{{position:absolute;left:10px;right:10px;top:170px;font-family:'Courier Prime','Courier New',monospace;font-size:11px;line-height:13px;color:#1b1b1b}}
.fc-file{{position:absolute;left:10px;bottom:6px;font-family:'Courier Prime','Courier New',monospace;font-size:7px;color:#3c3c3c;letter-spacing:.5px}}
.pp-ph .fc-name,.pp-ph .fc-cost,.pp-ph .fc-type,.pp-ph .fc-rules,.pp-ph .fc-plus,.pp-ph .fc-kw{{color:#b6b6b6}}
.pp-ph .fc-win{{left:6px;right:6px;width:auto}}
s.old,.old{{text-decoration:line-through;text-decoration-thickness:1.5px;opacity:.75}}
.rs{{font-family:'Top Secret','Courier New',monospace;font-size:13px;color:#151515;display:inline-block;transform:rotate(-6deg);margin:0 2px}}
.pp-ph .rs{{color:#c4c4c4}}
.jolt{{animation:jolt .5s cubic-bezier(.2,.8,.3,1.2) 1}}
@keyframes jolt{{0%{{transform:translate(0,0) rotate(0)}}18%{{transform:translate(-14px,4px) rotate(-5deg)}}40%{{transform:translate(8px,-2px) rotate(3deg)}}70%{{transform:translate(-3px,0) rotate(-1deg)}}100%{{transform:none}}}}
.dip{{animation:dip 1.8s ease-in-out 1}}
@keyframes dip{{0%{{transform:translate(0,0) rotate(0)}}30%{{transform:translate(-210px,150px) rotate(-8deg) scale(.7)}}62%{{transform:translate(-210px,150px) rotate(-8deg) scale(.7)}}100%{{transform:none}}}}
.dip .fc-win img{{animation:sharpen 1.8s ease-in 1}}
@keyframes sharpen{{0%,45%{{filter:blur(2.2px) contrast(.7) brightness(.8)}}100%{{filter:none}}}}
.drop{{animation:drop .9s cubic-bezier(.5,0,.8,.4) 1 forwards}}
@keyframes drop{{0%{{transform:none;opacity:1}}35%{{transform:translate(0,-20px) scale(.55) rotate(30deg);opacity:1}}100%{{transform:translate(var(--dx),150px) scale(.35) rotate(160deg);opacity:0}}}}
.rise{{animation:rise .5s ease-out 1 both}}
@keyframes rise{{0%{{opacity:0;transform:translate(0,16px) scale(1.12)}}100%{{opacity:1;transform:none}}}}
.flame{{animation:flick 1.6s ease-in-out infinite}}
@keyframes flick{{0%,100%{{transform:scale(1,1) rotate(-2deg)}}50%{{transform:scale(.9,1.12) rotate(3deg)}}}}
.tear{{animation:tear 1.1s cubic-bezier(.4,0,.7,.5) .3s 1 both}}
@keyframes tear{{0%{{transform:none;opacity:1}}100%{{transform:translate(30px,180px) rotate(28deg);opacity:0}}}}
.k-body{{animation:kb 5.5s ease-in-out infinite;transform-origin:640px 560px}}
@keyframes kb{{0%,100%{{transform:rotate(0deg)}}50%{{transform:rotate(.5deg)}}}}
.k-head{{animation:kh 7s ease-in-out infinite}}
@keyframes kh{{0%,100%{{transform:rotate(0deg)}}50%{{transform:rotate(-2deg)}}}}
.flip{{animation:flip .8s ease-in-out 1}}
@keyframes flip{{0%{{transform:rotateY(0)}}50%{{transform:rotateY(90deg)}}100%{{transform:rotateY(0)}}}}
@media (prefers-reduced-motion: reduce){{.k-body,.k-head,.flame,.jolt,.dip,.drop,.rise,.tear,.flip{{animation:none !important}}}}
'''

add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace">')

# ===== each place's backdrop, keeper and counter =====
# PAWN SHOP
add('<sc-if value="{{ isPawn }}" hint-placeholder-val="{{ true }}">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 40%, #1d1d1d, #0b0b0b)"></div>')
add(torn_print(ART['bribe'], 70, 70, 260, 184, -4, seed=21))
add(torn_print(ART['oldnews'], 950, 64, 250, 176, 3, seed=22))
add(keeper(B('3ef902'), B('81193a'), 588, 106, 104, 134, 520, 214, 240, 330, 'The pawnbroker behind the cage, his face dark under the lamp (a stand-in puppet)'))
# the keepsakes behind the bars, each on a thread with its price tag
add('<div aria-hidden="true" style="position: absolute; left: 352px; top: 0; width: 1.5px; height: 118px; background: #6d6d6d"></div>')
add(f'<button class="ks" onClick="{{{{buyWatch}}}}" aria-label="{{{{watchAria}}}}" style="left: 316px; top: 104px">{img(B("cdd0cc"), 0, 0, 74, 74, -6, extra="filter: drop-shadow(0 5px 6px rgba(0,0,0,0.8))")}</button>')
add('<div aria-hidden="true" style="position: absolute; left: 902px; top: 0; width: 1.5px; height: 112px; background: #6d6d6d"></div>')
add(f'<button class="ks" onClick="{{{{buyBook}}}}" aria-label="{{{{bookAria}}}}" style="left: 852px; top: 102px">{img(B("ea56a2"), 0, 0, 104, 80, 5, extra="filter: drop-shadow(0 5px 6px rgba(0,0,0,0.8))")}</button>')
add('<sc-if value="{{ watchShow }}" hint-placeholder-val="{{ true }}">' + paper_tag('<span style="font-family: \'Boston Traffic\', monospace; font-size: 11px; letter-spacing: 1px; color: #1b1b1b">POCKET WATCH</span> ' + stamp('[$30]', 13), 290, 184, -5) + '</sc-if>')
add('<sc-if value="{{ bookShow }}" hint-placeholder-val="{{ true }}">' + paper_tag('<span style="font-family: \'Boston Traffic\', monospace; font-size: 11px; letter-spacing: 1px; color: #1b1b1b">NOTEBOOK</span> ' + stamp('[$30]', 13), 858, 186, 4) + '</sc-if>')
# the cage: torn grey paper bars
for i, x in enumerate(range(286, 1010, 46)):
    add(f'<div aria-hidden="true" style="position: absolute; left: {x}px; top: 54px; width: 9px; height: 420px; background: #5c5c5c url({TEX}) center/cover; clip-path: {torn(14, 10, 100 + i)}; filter: drop-shadow(3px 0 3px rgba(0,0,0,0.85))"></div>')
add(f'<div aria-hidden="true" style="position: absolute; left: 270px; top: 46px; width: 746px; height: 14px; background: #5c5c5c url({TEX}) center/cover; clip-path: {torn(30, 20, 77)}; filter: drop-shadow(0 4px 4px rgba(0,0,0,0.85))"></div>')
add(counter(B('552557'), 462, 112, 'filter: brightness(0.72)', alt=''))
add('</sc-if>')

# DINER
add('<sc-if value="{{ isDiner }}" hint-placeholder-val="{{ false }}">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 40%, #202020, #0b0b0b)"></div>')
add(torn_print(B('73db93'), 60, 52, 1160, 330, -1, alt='The all-night diner: a lit counter and stools through the window', filt='filter: brightness(0.62) contrast(1.1)', seed=31))
add(keeper(B('82fa7b'), B('3e2421'), 590, 112, 100, 130, 520, 222, 236, 330, 'The counterman, face dark under the lamp (a stand-in puppet)'))
add(counter(B('552557'), 462, 112, 'filter: brightness(0.9) contrast(1.05)'))
add('</sc-if>')

# CHAPEL
add('<sc-if value="{{ isChapel }}" hint-placeholder-val="{{ false }}">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 38%, #1b1b1b, #090909)"></div>')
add(torn_print(B('7c2459'), 150, 40, 980, 400, 0.6, alt='The chapel: rows of candles in the dark', filt='filter: brightness(0.75) contrast(1.15)', seed=41))
add('<sc-if value="{{ flame }}" hint-placeholder-val="{{ false }}"><div aria-hidden="true" class="flame" style="position: absolute; left: 404px; top: 186px; width: 18px; height: 34px; background: #f4f4f4; clip-path: polygon(50% 0, 78% 42%, 70% 86%, 50% 100%, 28% 86%, 22% 44%); filter: drop-shadow(0 0 6px rgba(240,240,240,0.7)); transform-origin: 50% 100%"></div></sc-if>')
add(counter(B('552557'), 470, 46, 'filter: brightness(0.55)'))
add('<div aria-hidden="true" style="position: absolute; left: 0; top: 514px; width: 1280px; height: 60px; background: linear-gradient(#0a0a0a, #0e0e0e)"></div>')
add('</sc-if>')

# DOCTOR
add('<sc-if value="{{ isDoctor }}" hint-placeholder-val="{{ false }}">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 40%, #1f1f1f, #0b0b0b)"></div>')
add(torn_print(ART['scar'], 82, 70, 280, 196, -3, seed=51, filt='filter: brightness(0.8)'))
add(keeper(B('7e7648'), B('556c92'), 588, 110, 104, 136, 516, 222, 248, 326, 'The doctor, face dark under the lamp (a stand-in puppet)'))
add(counter(B('552557'), 462, 112, 'filter: brightness(0.8) contrast(1.05)'))
add(img(B('d45d9f'), 900, 392, 150, 120, -4, alt='An enamel tray (stand-in: the developing tray)', extra='filter: drop-shadow(0 8px 8px rgba(0,0,0,0.85))'))
add('</sc-if>')

# GYM
add('<sc-if value="{{ isGym }}" hint-placeholder-val="{{ false }}">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 40%, #1e1e1e, #0b0b0b)"></div>')
add(torn_print(ART['corner'], 70, 60, 420, 296, -2, alt='The empty ring', seed=61))
add(torn_print(ART['guard'], 950, 58, 250, 176, 4, alt='Gloves hanging on a nail', seed=62))
add(torn_print(ART['rhythm'], 930, 250, 250, 176, -3, alt='The heavy bag', seed=63))
add(keeper(B('17e655'), B('1bc1b5'), 586, 132, 112, 128, 506, 232, 270, 240, 'The trainer in a flat cap, face dark under the lamp (a stand-in puppet)'))
add(counter(ART['corner'], 462, 112, 'filter: brightness(0.6) contrast(1.2)', pos='50% 88%'))
add('</sc-if>')

# DARKROOM
add('<sc-if value="{{ isDark }}" hint-placeholder-val="{{ false }}">')
add(torn_print(B('70f46f'), 40, 50, 1200, 420, -0.5, alt='A public darkroom: benches and bottles under the safelight', filt='filter: brightness(0.85)', seed=71, border=False))
add('<div aria-hidden="true" style="position: absolute; left: 860px; top: 26px; width: 330px; height: 240px; background: radial-gradient(ellipse 50% 50% at 50% 45%, rgba(122,30,26,0.55), rgba(122,30,26,0) 70%); clip-path: ' + torn(12, 9, 72) + '"></div>')
add('<div aria-hidden="true" style="position: absolute; left: 905px; top: 72px; width: 220px; height: 150px; background: rgba(104,28,24,0.45); clip-path: ' + torn(10, 12, 73) + '"></div>')
add(img(B('1a64fc'), 940, 82, 150, 94, 0, alt='The safelight, red tissue behind its cage', extra='filter: sepia(1) hue-rotate(-50deg) saturate(2.2) brightness(0.62) drop-shadow(0 6px 8px rgba(0,0,0,0.8))'))
add(keeper(B('dbe4d5'), B('556c92'), 590, 112, 100, 128, 520, 220, 240, 326, 'The darkroom man in a cap, face dark under the lamp (a stand-in puppet)'))
add(counter(B('552557'), 462, 112, 'filter: brightness(0.6) sepia(0.25) hue-rotate(-35deg) saturate(1.4)'))
add(img(B('d45d9f'), 286, 392, 190, 150, -3, alt='The developer tray', extra='filter: brightness(0.8) drop-shadow(0 8px 8px rgba(0,0,0,0.85))'))
add('</sc-if>')

# EVIDENCE ROOM
add('<sc-if value="{{ isEvid }}" hint-placeholder-val="{{ false }}">')
add(torn_print(ART['dossier'], 40, 46, 1200, 410, 0, alt='Shelves of evidence boxes', filt='filter: brightness(0.6) contrast(1.1)', seed=81, border=False))
add(keeper(B('b98e43'), B('556c92'), 562, 96, 156, 174, 516, 226, 248, 326, 'The evidence clerk in a fedora, face dark under the lamp (a stand-in puppet)'))
add(counter(B('552557'), 462, 112, 'filter: brightness(0.72)'))
add('</sc-if>')

# QUIET BOOTH
add('<sc-if value="{{ isBooth }}" hint-placeholder-val="{{ false }}">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 45% 45%, #1a1a1a, #080808)"></div>')
add(torn_print(B('8bf8cb'), 110, 70, 560, 300, -1.5, alt='The back of a quiet room, seen from the booth', filt='filter: brightness(0.42) contrast(1.1)', seed=91))
add(counter(B('552557'), 452, 122, 'filter: brightness(0.62)'))
add(torn_print(ART['smoke'], 300, 362, 210, 148, 6, alt='An ashtray, a cigarette burning down', seed=92))
add('</sc-if>')

# PUB
add('<sc-if value="{{ isPub }}" hint-placeholder-val="{{ false }}">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 40%, #1d1d1d, #0a0a0a)"></div>')
add(torn_print(B('8bf8cb'), 120, 44, 520, 300, -2, alt='The lit BAR sign over the bottles', filt='filter: brightness(0.8)', seed=101))
add(torn_print(ART['chips'], 900, 70, 300, 210, 3, alt='The sailors’ card table: poker chips', seed=102))
add(keeper(B('a9bece'), B('81193a'), 584, 110, 118, 116, 526, 214, 228, 330, 'The barman in a tweed cap, face dark under the lamp (a stand-in puppet)'))
add(counter(B('552557'), 462, 112, 'filter: brightness(0.85)'))
add('</sc-if>')

# ===== what lies on the counter =====
# pawn: cards and items on the ledge
add('<sc-if value="{{ isPawn }}" hint-placeholder-val="{{ true }}">')
add('<sc-for list="{{ shelf }}" as="it" hint-placeholder-count="7">')
add('<button class="ledge {{it.cls}}" onClick="{{it.buy}}" aria-label="{{it.aria}}" style="left: {{it.x}}px; top: {{it.y}}px; rotate: {{it.r}}deg"><img src="{{it.src}}" alt="" style="display: block; width: {{it.w}}px; height: {{it.h}}px; object-fit: cover; {{it.css}}"><span class="ledge-tag">{{it.price}}</span><span class="ledge-name">{{it.label}}</span></button>')
add('</sc-for>')
add('<sc-for list="{{ slips }}" as="s" hint-placeholder-count="3">')
add('<button class="slip {{s.cls}}" onClick="{{s.go}}" aria-label="{{s.aria}}" style="left: {{s.x}}px; top: {{s.y}}px; rotate: {{s.r}}deg"><span class="slip-in"><span class="slip-t">{{s.t}}</span><span class="slip-p">{{s.p}}</span></span></button>')
add('</sc-for>')
add('</sc-if>')

# doctor: wounds pulled out
add('<sc-if value="{{ isDoctor }}" hint-placeholder-val="{{ false }}">')
add('<sc-for list="{{ wounds }}" as="w" hint-placeholder-count="2"><div class="{{w.cls}}" style="position: absolute; left: {{w.x}}px; top: 380px; --dx: {{w.dx}}px; filter: drop-shadow(0 5px 6px rgba(0,0,0,0.8))"><div class="pp-wound" style="width: 96px; height: 136px; box-sizing: border-box; padding: 6px; clip-path: ' + torn(8, 5, 55) + '"><img src="' + ART['wound'] + '" alt="A Wound" style="display: block; width: 84px; height: 60px; object-fit: cover"><div style="margin-top: 6px; font-family: \'28 Days Later\', monospace; font-size: 11px; color: #2a2a2a; transform: rotate(-4deg)">WOUND</div></div></div></sc-for>')
add('</sc-if>')

# the deck spread (chapel, gym, darkroom, pawn when sharpening)
add('<sc-if value="{{ spreadOn }}" hint-placeholder-val="{{ false }}">')
add('<sc-for list="{{ spread }}" as="c" hint-placeholder-count="21">' + small_print('c') + '</sc-for>')
add('</sc-if>')

# the picked card, before and after (upgrades) or alone (chapel)
add('<sc-if value="{{ showBefore }}" hint-placeholder-val="{{ false }}"><div class="rise" style="position: absolute; left: {{bx}}px; top: 156px; filter: drop-shadow(0 12px 14px rgba(0,0,0,0.85))">' + full_card('cb') + '</div></sc-if>')
add('<sc-if value="{{ showArrow }}" hint-placeholder-val="{{ false }}"><div aria-hidden="true" style="position: absolute; left: 640px; top: 262px; font-family: \'Top Secret\', monospace; font-size: 30px; color: #9a9a9a">&#8594;</div></sc-if>')
add('<sc-if value="{{ showAfter }}" hint-placeholder-val="{{ false }}"><div class="{{afterCls}}" style="position: absolute; left: 690px; top: 156px; filter: drop-shadow(0 12px 14px rgba(0,0,0,0.85))">' + full_card('ca') + '</div></sc-if>')
# chapel: the card left on the rail
add('<sc-if value="{{ railOn }}" hint-placeholder-val="{{ false }}"><div class="rise" style="position: absolute; left: 700px; top: 404px; transform: rotate(-7deg) scale(0.42); transform-origin: 0 0; filter: drop-shadow(0 8px 8px rgba(0,0,0,0.85))">' + full_card('cr') + '</div></sc-if>')

# evidence room: three boxes, lids off, a card in each
add('<sc-if value="{{ isEvid }}" hint-placeholder-val="{{ false }}">')
add('<sc-for list="{{ boxes }}" as="b" hint-placeholder-count="3"><div style="position: absolute; left: {{b.x}}px; top: 258px">'
    '<button class="offer {{b.cls}}" onClick="{{b.pick}}" aria-label="{{b.aria}}" aria-pressed="{{b.on}}" style="left: 22px; top: 0">' + full_card('b.card') + '</button>'
    f'<div aria-hidden="true" style="position: absolute; left: 0; top: 164px; width: 212px; height: 150px; overflow: hidden; clip-path: {torn(10, 4, 82)}; filter: drop-shadow(0 8px 8px rgba(0,0,0,0.9))"><img src="{ART["dossier"]}" alt="" style="width: 520px; height: 366px; margin-left: -{{{{b.ox}}}}px; margin-top: -150px; filter: brightness(0.9) contrast(1.15)"></div>'
    '</div></sc-for>')
add('</sc-if>')

# pub: the card game, gossip slip
add('<sc-if value="{{ isPub }}" hint-placeholder-val="{{ false }}">')
add('<sc-if value="{{ gameOn }}" hint-placeholder-val="{{ false }}">')
add(f'<div class="flip" style="position: absolute; left: 404px; top: 360px; width: 96px; height: 136px; filter: drop-shadow(0 6px 8px rgba(0,0,0,0.85))"><div class="pp-np" style="width: 100%; height: 100%; box-sizing: border-box; padding: 8px; clip-path: {torn(8, 3, 104)}"><div style="font-family: \'Top Secret\', monospace; font-size: 26px; color: #151515; text-align: center; margin-top: 34px">{{{{turned}}}}</div></div></div>')
add(img(B('dc0945'), 300, 420, 96, 58, -8, alt='Your nine dollars on the table', extra='filter: drop-shadow(0 4px 5px rgba(0,0,0,0.8))'))
add('</sc-if>')
add('<sc-if value="{{ wonOn }}" hint-placeholder-val="{{ false }}"><sc-for list="{{ pubOffer }}" as="o" hint-placeholder-count="3"><button class="offer {{o.cls}}" onClick="{{o.pick}}" aria-label="{{o.aria}}" aria-pressed="{{o.on}}" style="left: {{o.x}}px; top: 192px; rotate: {{o.r}}deg">' + full_card('o.card') + '</button></sc-for></sc-if>')
add('<sc-if value="{{ gossipOn }}" hint-placeholder-val="{{ false }}"><div class="rise" style="position: absolute; left: 446px; top: 396px; transform: rotate(-3deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.8))"><div class="grey" style="width: 300px; box-sizing: border-box; padding: 12px 14px 10px; clip-path: ' + torn(10, 2, 105) + '"><div style="font-family: \'Courier Prime\', monospace; font-size: 13px; line-height: 17px; color: #1b1b1b">Moreau. Opens with the small lie, every time. Then he fusses with the trays.</div><div style="margin-top: 6px">' + stamp('[SMALL LIE]', 13) + ' ' + stamp('[FUSS WITH THE TRAYS]', 13) + '</div></div></div></sc-if>')
add('</sc-if>')

# quiet booth: the police notice, torn, the Heat restamped
add('<sc-if value="{{ isBooth }}" hint-placeholder-val="{{ false }}">')
NOTICE_CP = torn(12, 2.5, 93)
add(f'<div style="position: absolute; left: 790px; top: 118px; width: 290px; transform: rotate(2deg); filter: drop-shadow(0 8px 9px rgba(0,0,0,0.8))">'
    f'<div class="grey" style="width: 290px; box-sizing: border-box; padding: 16px 18px 12px; clip-path: {NOTICE_CP}"><div style="font-family: \'28 Days Later\', monospace; font-size: 26px; color: #151515">POLICE NOTICE</div><div style="height: 2px; background: #1d1d1d; margin: 6px 0 8px; opacity: .7"></div><div style="font-family: \'Courier Prime\', monospace; font-size: 12px; line-height: 15px; color: #1b1b1b">A man in a grey hat and a trench coat. Asked questions on the waterfront and downtown tonight. Hold him for questions.</div><div style="height: 74px"></div></div>'
    f'<div class="{{{{tearCls}}}}" style="position: absolute; left: 0; top: 116px; width: 290px; height: 80px"><div class="grey" style="width: 100%; height: 100%; clip-path: {torn(12, 9, 94)}"></div><div style="position: absolute; left: 30px; top: 20px">{stamp("[HEAT {{heat0}}]", 30, -6)}</div></div>'
    f'<div class="rise" style="position: absolute; left: 70px; top: 128px">{stamp("{{boothStamp}}", 30, 4)}</div></div>')
add('</sc-if>')

# ===== the shared frame =====
# lighter keepsake on its thread, plus any bought keepsake
add('<div aria-hidden="true" style="position: absolute; left: 66px; top: -4px; width: 1.5px; height: 30px; background: #6d6d6d"></div>')
add(img(B('6760d2'), 36, 20, 52, 91, -6, alt='The lighter, a keepsake', extra='filter: drop-shadow(0 6px 6px rgba(0,0,0,0.8))'))
add('<sc-if value="{{ ownWatch }}" hint-placeholder-val="{{ false }}"><div aria-hidden="true" style="position: absolute; left: 112px; top: -4px; width: 1.5px; height: 36px; background: #6d6d6d"></div>' + img(B('cdd0cc'), 88, 28, 50, 50, 6, alt='The pocket watch, a keepsake', extra='filter: drop-shadow(0 5px 5px rgba(0,0,0,0.8))', cls='rise') + '</sc-if>')
add('<sc-if value="{{ ownBook }}" hint-placeholder-val="{{ false }}"><div aria-hidden="true" style="position: absolute; left: 160px; top: -4px; width: 1.5px; height: 40px; background: #6d6d6d"></div>' + img(B('ea56a2'), 128, 32, 66, 50, -4, alt='The dead informant’s notebook, a keepsake', extra='filter: drop-shadow(0 5px 5px rgba(0,0,0,0.8))', cls='rise') + '</sc-if>')

# place name and time cost
add(f'<div style="position: absolute; left: 214px; top: 62px; transform: rotate(-2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7)); z-index: 2"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><h1 style="margin: 0; font-family: \'28 Days Later\', \'Courier New\', monospace; font-size: 30px; font-weight: normal; letter-spacing: 2px; color: #151515; line-height: 1">{{{{placeName}}}}</h1></div></div>')
add(f'<div style="position: absolute; left: 226px; top: 112px; z-index: 2">{stamp("{{costStamp}}", 20, 3, "#a4a4a4")}</div>')

# clock, top right
add('<div style="position: absolute; left: 1124px; top: 14px; width: 116px; height: 116px; transform: rotate(4deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.75))">'
    + f'<img src="{B("cdd0cc")}" alt="" style="position: absolute; inset: 0; width: 116px; height: 116px">'
    + f'<img src="{B("fc0ff0")}" alt="" style="position: absolute; left: 54.8px; top: 33.45px; width: 6.5px; height: 34.5px; transform-origin: 3.2px 24.55px; transform: rotate({{{{hd}}}}deg); transition: transform .55s">'
    + f'<img src="{B("9d7fa2")}" alt="" style="position: absolute; left: 54.95px; top: 23.65px; width: 6px; height: 43.5px; transform-origin: 3px 34.35px; transform: rotate({{{{md}}}}deg); transition: transform .55s"></div>')
add(paper_tag(f'<div style="font-family: \'Top Secret\', \'Courier New\', monospace; font-size: 17px; color: #151515; text-align: center; line-height: 20px">{{{{time}}}}</div>', 1128, 138, -2, w=122))

# cash, where the stop reads it
add('<sc-if value="{{ showCash }}" hint-placeholder-val="{{ true }}">' + f'<div style="position: absolute; left: 1150px; top: 186px; transform: rotate(-5deg)">{img(B("dc0945"), 0, 0, 96, 57, 0, extra="filter: drop-shadow(0 5px 5px rgba(0,0,0,0.75))")}<div aria-hidden="true" style="position: absolute; left: 40px; top: -4px; width: 15px; height: 66px; background: #4c4c4c; transform: rotate(3deg); box-shadow: 0 2px 2px rgba(0,0,0,0.6)"></div></div>'
    + paper_tag('<span style="font-family: \'Boston Traffic\', monospace; font-size: 13px; letter-spacing: 1px; color: #1d1d1d">CASH</span> ' + stamp('[{{cash}}]', 16), 1148, 250, 4) + '</sc-if>')
# heat, where the stop reads it (pawn shop's informant)
add('<sc-if value="{{ showHeat }}" hint-placeholder-val="{{ true }}">' + paper_tag('<div style="font-family: \'28 Days Later\', monospace; font-size: 15px; color: #151515">POLICE NOTICE</div><div style="margin-top: 4px">' + stamp('[HEAT {{heat}}]', 20, -5) + '</div>', 1110, 300, 3, w=146, pad='8px 10px 6px') + '</sc-if>')
# the stop's result stamp
add('<sc-if value="{{ resultOn }}" hint-placeholder-val="{{ false }}"><div class="rise" style="position: absolute; left: {{rx}}px; top: {{ry}}px; z-index: 3">' + paper_tag(stamp('{{result}}', 22), 0, 0, -4) + '</div></sc-if>')

# the choices
add('<sc-for list="{{ choices }}" as="ch" hint-placeholder-count="3"><button class="st-b {{ch.cls}}" onClick="{{ch.go}}" aria-label="{{ch.aria}}" style="left: 40px; top: {{ch.y}}px; rotate: {{ch.r}}deg"><span class="st-in" style="clip-path: ' + scrap() + '">{{ch.t}}</span><sc-if value="{{ch.hasP}}" hint-placeholder-val="{{ false }}"><span class="tie">' + stamp('{{ch.p}}', 14) + '</span></sc-if></button></sc-for>')

# pocket strip and its items, bottom left
add(f'<img src="{B("8044cd")}" alt="" style="position: absolute; left: -16px; top: 600px; width: 210px; height: 60px; object-fit: cover; clip-path: {torn(20, 6, 9)}; filter: drop-shadow(0 4px 5px rgba(0,0,0,0.8))">')
add('<sc-for list="{{ pocket }}" as="pk" hint-placeholder-count="1"><div class="rise" style="position: absolute; left: {{pk.x}}px; top: 584px; transform: rotate({{pk.r}}deg); filter: drop-shadow(0 3px 3px rgba(0,0,0,0.6))">' + paper_tag('<span style="font-family: \'Boston Traffic\', monospace; font-size: 11px; letter-spacing: 1px; color: #1d1d1d">{{pk.t}}</span>', 0, 0, 0, pad='5px 7px 14px') + '</div></sc-for>')

# deck envelope, where the stop touches the deck
add('<sc-if value="{{ showDeck }}" hint-placeholder-val="{{ false }}">' + f'<div style="position: absolute; left: 1146px; top: 520px; transform: rotate(5deg); filter: drop-shadow(0 6px 6px rgba(0,0,0,0.8))">{img(B("17ab6d"), 0, 0, 74, 104, 0, alt="The deck, in its string-tie envelope")}<div style="position: absolute; left: 16px; top: 46px">{stamp("[{{deckCount}}]", 20, -6)}</div></div>' + '</sc-if>')

# the foot strip: his arrival line
add(f'<div style="position: absolute; left: 210px; top: 646px; width: 900px; filter: drop-shadow(0 4px 5px rgba(0,0,0,0.8))"><div style="background: #161616; box-sizing: border-box; padding: 12px 22px 10px; clip-path: {torn(24, 4, 12)}"><p style="margin: 0; font-family: \'Courier Prime\', \'Courier New\', monospace; font-size: 15px; line-height: 21px; color: #a6a6a6">{{{{line}}}}</p></div></div>')

# mockup controls: which stop, and replay
add('<div role="group" aria-label="Mockup: pick a stop" style="position: absolute; left: 330px; top: 4px; display: flex; gap: 4px; z-index: 4"><sc-for list="{{ stopTabs }}" as="tb" hint-placeholder-count="9"><button class="mk {{tb.cls}}" onClick="{{tb.go}}" aria-pressed="{{tb.on}}"><span>{{tb.t}}</span></button></sc-for><button class="mk" onClick="{{again}}"><span>START OVER</span></button><sc-if value="{{ isBooth }}" hint-placeholder-val="{{ false }}"><button class="mk {{h0cls}}" onClick="{{heatZero}}" aria-pressed="{{h0on}}"><span>AT HEAT 0</span></button></sc-if></div>')

add(GRAIN)
add('<div aria-hidden="true" style="position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 80% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)"></div>')
add('</div>')

EXTRA_CSS = f'''
.ks{{position:absolute;padding:0;border:0;background:none;cursor:pointer;width:104px;height:84px}}
.ks:hover,.ks:focus-visible{{translate:0 -4px}}
.ks:focus-visible{{outline:2px solid #b4b4b4;outline-offset:3px}}
.ledge{{position:absolute;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 5px 6px rgba(0,0,0,0.85));transition:translate .15s}}
.ledge:hover,.ledge:focus-visible{{translate:0 -6px}}
.ledge:focus-visible{{outline:2px solid #b4b4b4;outline-offset:3px}}
.ledge.sold{{opacity:0;pointer-events:none;transition:opacity .4s}}
.ledge.poor{{cursor:default;opacity:.55}}
.ledge-tag{{position:absolute;right:-12px;top:-12px;padding:3px 5px 1px;background:#8f8f8f;font-family:'Top Secret','Courier New',monospace;font-size:13px;color:#151515;clip-path:polygon(6% 0,100% 8%,94% 100%,0 90%)}}
.ledge-name{{position:absolute;left:0;bottom:-18px;white-space:nowrap;font-family:'Boston Traffic','Courier New',monospace;font-size:10px;letter-spacing:1px;color:#a4a4a4}}
.slip{{position:absolute;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 4px 4px rgba(0,0,0,0.8));transition:translate .15s;min-height:44px}}
.slip:hover,.slip:focus-visible{{translate:0 -4px}}
.slip:focus-visible{{outline:2px solid #b4b4b4;outline-offset:3px}}
.slip.used{{opacity:.45;cursor:default}}
.slip-in{{display:flex;align-items:baseline;gap:8px;padding:9px 12px 6px;background:#b0b0b0 url({TEX}) center/cover;clip-path:polygon(0 4%,100% 0,99% 96%,1% 100%)}}
.slip-t{{font-family:'Boston Traffic','Courier New',monospace;font-size:13px;letter-spacing:1px;color:#161616}}
.slip-p{{font-family:'Top Secret','Courier New',monospace;font-size:14px;color:#151515}}
.offer{{position:absolute;padding:0;border:0;background:none;cursor:pointer;transition:translate .18s;filter:drop-shadow(0 8px 10px rgba(0,0,0,0.85))}}
.offer:hover,.offer:focus-visible{{translate:0 -8px}}
.offer:focus-visible{{outline:2px solid #b4b4b4;outline-offset:4px}}
.offer.sel{{translate:0 -16px;filter:drop-shadow(0 0 0 #b4b4b4) drop-shadow(0 12px 14px rgba(0,0,0,0.9))}}
.offer.sel .fc{{outline:3px solid #b4b4b4;outline-offset:-3px}}
.offer.taken{{translate:0 -60px;opacity:0;pointer-events:none;transition:translate .5s,opacity .5s}}
.offer.left{{opacity:.3;pointer-events:none}}
'''

JS = r'''
const D = __DATA__;
const T0 = 112; // 1:52 am
const SPREAD_STOPS = { chapel: 1, gym: 1, dark: 1 };
const sideOk = (stop, c) => stop === 'gym' ? (c.side === 'st' || c.side === 'bo') : stop === 'dark' ? (c.side === 'in' || c.side === 'bo') : true;
function cardView(key, up, opt) {
  const c = D.cards[key];
  opt = opt || {};
  const showUp = !!up;
  const plus = !!opt.plus;
  const segs = c.segs.map(g => ({ t: g.t, n: g.n, u: g.u, num: g.n !== '', up: showUp && g.u !== '', ocls: showUp && g.u !== '' ? 'old' : '' }));
  return {
    name: c.name, art: c.art, type: c.type, kw: c.kw || '', hasKw: !!c.kw, tag: c.tag || '', hasTag: !!c.tag,
    cost: c.cost == null ? '' : c.cost, hasCost: c.cost != null, costUp: c.costUp || '', costUpShow: showUp && !!c.costUp, costOldCls: showUp && c.costUp ? 'old' : '',
    plus: plus, segs: segs, edge: D.edges[c.side || ''], isFile: c.paper === 'cf',
    pcls: (c.wound ? 'pp-wound' : 'pp-' + c.paper) + (c.dirty ? ' pp-dirty' : ''), artCls: opt.soft ? 'soft' : ''
  };
}
class Component extends DCLogic {
  st() { return this.state || {}; }
  fresh(stop, extra) {
    if (stop === 'booth' && !extra) extra = { t: T0 + 10, heat: 2, done: true };
    this.setState(Object.assign({ stop: stop, sel: null, done: false, second: false, ups: {}, removed: {}, upCount: 0, anim: '', result: '', pubPick: '', turn: '', won: false, offerPick: null, taken: false, sharpen: false, wDone: false, cash: 34, heat: 5, t: T0, pocket: [], owned: {}, sold: {}, tip: false, paid: false, h0: false, pUsed: false }, extra || {}));
  }
  componentDidMount() { if (!this.st().stop) this.fresh('pawn'); }
  componentWillUnmount() { if (this._t) clearTimeout(this._t); }
  later(ms, f) { if (this._t) clearTimeout(this._t); this._t = setTimeout(f, ms); }
  renderVals() {
    const s = this.st();
    const stop = s.stop || 'pawn';
    const ups = s.ups || {}, removed = s.removed || {};
    const t = s.t == null ? T0 : s.t;
    const v = {};
    D.stops.forEach(k => { v['is' + { pawn: 'Pawn', diner: 'Diner', chapel: 'Chapel', doctor: 'Doctor', gym: 'Gym', dark: 'Dark', evid: 'Evid', booth: 'Booth', pub: 'Pub' }[k]] = stop === k; });
    v.placeName = D.full[stop];
    v.costStamp = '[10 MIN]';
    const h = Math.floor(t / 60) % 12, m = t % 60;
    v.time = '[' + (h === 0 ? 12 : h) + ':' + String(m).padStart(2, '0') + ' A.M.]';
    v.hd = Math.round((h + m / 60) * 300) / 10; v.md = m * 6;
    const cash = s.cash == null ? 34 : s.cash, heat = s.heat == null ? 5 : s.heat;
    v.cash = cash; v.heat = heat;
    v.showCash = stop === 'pawn' || stop === 'diner' || stop === 'pub';
    v.showHeat = stop === 'pawn';
    v.showDeck = !!SPREAD_STOPS[stop] || stop === 'pawn' || stop === 'doctor' || stop === 'evid';
    v.line = (stop === 'chapel' && s.done && s.sel != null && D.deck[s.sel] === 'leanon') ? D.leanon : D.lines[stop];
    v.flame = stop === 'chapel' && s.done && s.sel != null && D.deck[s.sel] === 'leanon';
    v.stopTabs = D.stops.map(k => ({ t: D.names[k], on: k === stop, cls: k === stop ? 'on' : '', go: () => this.fresh(k) }));
    v.again = () => this.fresh(stop);
    v.h0on = !!s.h0; v.h0cls = s.h0 ? 'on' : '';
    v.heatZero = () => this.fresh('booth', { h0: !s.h0, heat: s.h0 ? 5 : 0, done: true, t: T0 + 10 });
    const pocket = (s.pocket || []).map((p, i) => ({ t: p, x: 18 + i * 56, r: [-8, 5, -3][i % 3] }));
    v.pocket = pocket;
    v.ownWatch = !!(s.owned || {}).watch; v.ownBook = !!(s.owned || {}).book;
    let deckCount = 0;
    D.deck.forEach((k, i) => { if (!removed[i]) deckCount++; });
    if (stop === 'doctor' && s.wDone) deckCount -= 2;
    v.deckCount = deckCount;
    v.resultOn = !!s.result; v.result = s.result || ''; v.rx = 900; v.ry = 404;
    const choices = [];
    const add = (t, go, opt) => choices.push(Object.assign({ t: t, go: go, cls: '', aria: t.toLowerCase(), hasP: false, p: '' }, opt || {}));
    const leave = () => this.fresh(stop);
    // ----- the deck spread -----
    const spreadOn = !!SPREAD_STOPS[stop] || (stop === 'pawn' && s.sharpen);
    v.spreadOn = spreadOn;
    const sel = s.sel;
    const canPick = (i) => {
      const k = D.deck[i], c = D.cards[k];
      if (removed[i]) return false;
      if (stop === 'chapel') return !s.done;
      if (stop === 'pawn') return !!c.dirty && !ups[i] && D.upg.indexOf(k) >= 0 && !s.done;
      if (stop === 'gym' || stop === 'dark') {
        if (s.done && !s.second) return false;
        return D.upg.indexOf(k) >= 0 && !c.dirty && sideOk(stop, c) && !ups[i];
      }
      return false;
    };
    const n = D.deck.length;
    v.spread = D.deck.map((k, i) => {
      const c = D.cards[k];
      const ok = canPick(i);
      const cls = (removed[i] ? 'gone' : '') + (sel === i ? ' sel' : '') + (!ok && sel !== i ? ' dim' : '');
      let why = '';
      if (!ok && !removed[i]) {
        if (stop === 'gym' || stop === 'dark') why = c.dirty ? ', Dirty cards are sharpened at the pawn shop' : !sideOk(stop, c) ? ', not upgraded here' : ups[i] ? ', already upgraded' : D.upg.indexOf(k) < 0 ? ', no upgrade drafted yet' : '';
        if (stop === 'pawn') why = !c.dirty ? ', only Dirty cards' : ', no upgrade drafted yet';
      }
      return {
        name: c.name, art: c.art, pcls: (c.wound ? 'pp-wound' : 'pp-' + c.paper) + (c.dirty ? ' pp-dirty' : ''), plus: !!ups[i],
        x: 40 + i * ((1200 - 66) / (n - 1)), y: 486 + (i % 2) * 6, r: [-4, 2, -1, 3, -2][i % 5], on: sel === i, cls: cls,
        aria: c.name.toLowerCase() + (ups[i] ? ', upgraded' : '') + why,
        pick: () => { if (ok) this.setState({ sel: i, anim: '' }); }
      };
    });
    v.showBefore = false; v.showAfter = false; v.showArrow = false; v.railOn = false; v.bx = 470; v.afterCls = '';
    if (sel != null && (spreadOn || stop === 'chapel')) {
      const k = D.deck[sel];
      if (stop === 'chapel') {
        if (!s.done) { v.showBefore = true; v.bx = 556; v.cb = cardView(k, false); }
        else { v.railOn = true; v.cr = cardView(k, false); }
      } else {
        v.showBefore = true; v.showArrow = true; v.showAfter = true;
        v.cb = cardView(k, false);
        v.ca = cardView(k, true, { plus: true, soft: stop === 'dark' && s.anim !== 'dip' && !ups[sel] });
        v.afterCls = s.anim || '';
      }
    }
    v.cb = v.cb || cardView('jab', false); v.ca = v.ca || cardView('jab', false); v.cr = v.cr || cardView('jab', false);
    // ----- per stop -----
    const spend = (amt) => cash >= amt;
    if (stop === 'pawn') {
      const sold = s.sold || {};
      const tk = (o) => Object.assign(s.pUsed ? {} : { t: t + 10, pUsed: true }, o);
      const items = [
        { id: 'uppercut', src: D.cards.uppercut.art, label: 'UPPERCUT', p: 6, w: 92, h: 64, css: 'border: 4px solid #8f8f8f; box-sizing: border-box', card: 1 },
        { id: 'guard', src: D.cards.guard.art, label: 'GUARD UP', p: 9, w: 92, h: 64, css: 'border: 4px solid #adadad; box-sizing: border-box', card: 1 },
        { id: 'rhythm', src: D.cards.rhythm.art, label: 'RHYTHM', p: 18, w: 92, h: 64, css: 'border: 4px solid #353535; box-sizing: border-box', card: 1 },
        { id: 'cab', src: '__CAB__', label: 'CAB FARE', p: 5, w: 70, h: 35, css: '' },
        { id: 'late', src: '__LATE__', label: 'LATE EDITION', p: 3, w: 74, h: 54, css: 'filter: grayscale(1) brightness(1.1)' },
        { id: 'band', src: '__BAND__', label: 'BANDAGE', p: 4, w: 64, h: 48, css: '' },
        { id: 'gun', src: '__TEX__', label: 'SNUB NOSE 38', p: 6, w: 64, h: 40, css: 'filter: brightness(0.75)' }
      ];
      const xs = [300, 410, 520, 690, 800, 900, 990], ys = [404, 410, 402, 426, 414, 420, 428], rs = [-4, 3, -2, 6, -5, 3, -7];
      v.shelf = items.map((it, i) => {
        const poor = !spend(it.p);
        return Object.assign({}, it, { x: xs[i], y: ys[i], r: rs[i], price: '[$' + it.p + ']', cls: sold[it.id] ? 'sold' : poor ? 'poor' : '',
          aria: (it.card ? it.label.toLowerCase() + ' card' : it.label.toLowerCase()) + ', ' + it.p + ' dollars' + (poor ? ', not enough cash' : ''),
          buy: () => { if (sold[it.id] || poor) return; const pk = (s.pocket || []).slice(); if (!it.card) { if (pk.length >= 3) return; pk.push(it.label); }
            this.setState(tk({ cash: cash - it.p, sold: Object.assign({}, sold, { [it.id]: 1 }), pocket: pk, result: it.card ? '[INTO THE DECK]' : '[INTO THE POCKET]' })); } });
      });
      const owned = s.owned || {};
      v.watchShow = !owned.watch; v.bookShow = !owned.book;
      v.watchAria = owned.watch ? 'pocket watch, bought' : 'pocket watch keepsake, 30 dollars' + (spend(30) ? '' : ', not enough cash');
      v.bookAria = owned.book ? 'notebook, bought' : 'dead informant’s notebook keepsake, 30 dollars' + (spend(30) ? '' : ', not enough cash');
      v.buyWatch = () => { if (!owned.watch && spend(30)) this.setState(tk({ cash: cash - 30, owned: Object.assign({}, owned, { watch: 1 }), result: '[ON THE THREAD]' })); };
      v.buyBook = () => { if (!owned.book && spend(30)) this.setState(tk({ cash: cash - 30, owned: Object.assign({}, owned, { book: 1 }), result: '[ON THE THREAD]' })); };
      v.slips = [
        { t: 'A TIP', p: '[$4]', x: 470, y: 300, r: -3, used: s.tip, go: () => { if (!s.tip && spend(4)) this.setState(tk({ tip: true, cash: cash - 4, result: '[TIP 3 ROWS]' })); } },
        { t: 'PAY HIM OFF', p: '[$6]', x: 600, y: 318, r: 2, used: s.paid, go: () => { if (!s.paid && spend(6)) this.setState(tk({ paid: true, cash: cash - 6, heat: Math.max(0, heat - 2), result: '[-2 HEAT]' })); } },
        { t: 'SHARPEN IT', p: '', x: 734, y: 300, r: -2, used: s.sharpen, go: () => this.setState({ sharpen: !s.sharpen, sel: null }) }
      ].map(x => Object.assign(x, { cls: x.used ? 'used' : '', aria: x.t.toLowerCase() + (x.p ? ', ' + x.p.replace(/[\[\]$]/g, '') + ' dollars' : ', upgrade a Dirty card') }));
      if (s.sharpen && sel != null && !s.done) add('SHARPEN IT', () => { const u = Object.assign({}, ups, { [sel]: 1 }); this.setState(tk({ ups: u, done: true, anim: 'jolt', result: '[SHARPENED]' })); }, { cls: 'lit', aria: 'sharpen this card' });
      add('LEAVE', leave, { aria: 'leave the pawn shop' });
    } else { v.shelf = []; v.slips = []; v.watchShow = false; v.bookShow = false; v.watchAria = ''; v.bookAria = ''; v.buyWatch = () => {}; v.buyBook = () => {}; }
    if (stop === 'diner') {
      add('COFFEE', () => { if (s.done || !spend(5) || (s.pocket || []).length >= 3) return; this.setState({ done: true, cash: cash - 5, pocket: (s.pocket || []).concat(['COFFEE']), t: t + 10, result: '[INTO THE POCKET]' }); }, { hasP: true, p: '[$5]', cls: s.done ? 'off' : '', aria: 'coffee, 5 dollars' });
      add('LEAVE', leave, { aria: 'leave the diner' });
    }
    if (stop === 'chapel') {
      if (sel != null && !s.done) add('SET IT DOWN', () => { const r = Object.assign({}, removed, { [sel]: 1 }); this.setState({ removed: r, done: true, t: t + 10, result: '[REMOVED]' }); }, { cls: 'lit', aria: 'remove this card from the deck' });
      add('LEAVE', leave, { aria: 'leave the chapel' });
    }
    if (stop === 'doctor') {
      add('PATCH UP', () => { if (s.wDone) return; this.setState({ wDone: true, t: t + 10, result: '[2 WOUNDS GONE]' }); }, { cls: s.wDone ? 'off' : 'lit', aria: 'remove every Wound' });
      add('LEAVE', leave, { aria: 'leave the doctor' });
      v.wounds = [{ x: 420, dx: 330 }, { x: 540, dx: 230 }].map(w => Object.assign(w, { cls: s.wDone ? 'drop' : '' }));
    } else v.wounds = [];
    if (stop === 'gym' || stop === 'dark') {
      const word = stop === 'gym' ? 'UPGRADE' : 'DEVELOP';
      if (sel != null && !ups[sel] && (!s.done || s.second)) add(word, () => {
        const u = Object.assign({}, ups, { [sel]: 1 });
        this.setState({ ups: u, done: true, second: false, upCount: (s.upCount || 0) + 1, anim: stop === 'gym' ? 'jolt' : 'dip', t: t + (s.upCount ? 0 : 10), result: '[UPGRADED]' });
      }, { cls: 'lit', aria: word.toLowerCase() + ' this card' });
      if (s.done && !s.second && (s.upCount || 0) < 2) add('SECOND ONE', () => this.setState({ second: true, sel: null, anim: '', result: '', t: t + 10 }), { hasP: true, p: '[10 MIN]', aria: 'upgrade a second card, 10 more minutes' });
      add('LEAVE', leave, { aria: 'leave' });
    }
    if (stop === 'evid') {
      const offer = ['hotel', 'lettalk', 'cross'];
      v.boxes = offer.map((k, i) => ({ x: 248 + i * 250, ox: 20 + i * 150, card: cardView(k, false), on: s.offerPick === i,
        cls: s.taken ? (s.offerPick === i ? 'taken' : 'left') : s.offerPick === i ? 'sel' : '',
        aria: D.cards[k].name.toLowerCase() + ' card', pick: () => { if (!s.taken) this.setState({ offerPick: i }); } }));
      if (s.offerPick != null && !s.taken) add('TAKE IT', () => this.setState({ taken: true, t: t + 10, result: '[INTO THE DECK]' }), { cls: 'lit', aria: 'take this card' });
      if (s.taken) add('LEAVE', leave, { aria: 'leave the evidence room' });
    } else v.boxes = [];
    if (stop === 'booth') {
      const h0 = !!s.h0;
      v.heat0 = h0 ? 0 : 5;
      v.tearCls = h0 ? '' : 'tear';
      v.boothStamp = h0 ? '[TIP 3 ROWS]' : '[HEAT 2]';
      add('LEAVE', leave, { aria: 'leave the booth' });
    } else { v.heat0 = 0; v.tearCls = ''; v.boothStamp = ''; }
    if (stop === 'booth' && !s.done) { /* arriving: it happens as he sits down */ }
    if (stop === 'pub') {
      const pick = s.pubPick || '';
      const lock = !!pick;
      add('GOSSIP', () => { if (!lock) this.setState({ pubPick: 'gossip', t: t + 10, result: '[PINNED ON THE MAP]' }); }, { cls: lock && pick !== 'gossip' ? 'off' : pick === 'gossip' ? 'lit' : '', aria: 'gossip about Moreau, free' });
      add('CARDS', () => { if (lock || !spend(9)) return; const win = !s.lostOnce; this.setState({ pubPick: 'cards', cash: cash - 9, turn: win ? 'WIN' : 'LOSE', won: false, lostOnce: !s.lostOnce, t: t + 10 }); this.later(900, () => this.setState(win ? { won: true } : { result: '[LOST $9]' })); }, { hasP: true, p: '[$9]', cls: lock && pick !== 'cards' ? 'off' : pick === 'cards' ? 'lit' : '', aria: 'the card game, bet 9 dollars' });
      add('BAR FIGHT', () => { if (!lock) this.setState({ pubPick: 'fight', result: '[TO THE STREET FIGHT]' }); }, { cls: lock && pick !== 'fight' ? 'off' : '', aria: 'a bar fight' });
      add('MOREAU', () => { if (!lock) this.setState({ pubPick: 'moreau', result: '[TO THE INTERROGATION]' }); }, { cls: lock && pick !== 'moreau' ? 'off' : '', aria: 'interrogate Moreau, here until 3:00' });
      v.gameOn = pick === 'cards' && !s.won; v.turned = s.turn ? '[' + s.turn + ']' : '';
      v.wonOn = pick === 'cards' && !!s.won; v.gossipOn = pick === 'gossip';
      const offer = ['rhythm', 'scar', 'breaking'];
      v.pubOffer = offer.map((k, i) => ({ x: 380 + i * 186, r: [-3, 1, 4][i], card: cardView(k, false), on: s.offerPick === i,
        cls: s.taken ? (s.offerPick === i ? 'taken' : 'left') : s.offerPick === i ? 'sel' : '',
        aria: D.cards[k].name.toLowerCase() + ' card', pick: () => { if (!s.taken) this.setState({ offerPick: i }); } }));
      if (v.wonOn && s.offerPick != null && !s.taken) add('TAKE IT', () => this.setState({ taken: true, result: '[INTO THE DECK]' }), { cls: 'lit', aria: 'take this card' });
      add('LEAVE', leave, { aria: 'leave the pub' });
    } else { v.gameOn = false; v.wonOn = false; v.gossipOn = false; v.turned = ''; v.pubOffer = []; }
    choices.forEach((c, i) => { c.y = 228 + i * 58; c.r = [-2, 1.5, -1, 2, -1.5][i % 5]; });
    v.choices = choices;
    return v;
  }
}
'''

def main():
    data = json.dumps(DATA, ensure_ascii=False)
    js = JS.replace('__DATA__', data).replace('__CAB__', B('0fcd47')).replace('__LATE__', ART['oldnews']).replace('__BAND__', ART['wound']).replace('__TEX__', TEX)
    html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Stop screens</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Courier+Prime&amp;display=swap" rel="stylesheet">
<style>{CSS}{EXTRA_CSS}</style>
</helmet>
{chr(10).join(H)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":720}}}}'>
{js}
</script>
</body>
</html>
'''
    assert "'" not in data or True
    open(OUT, 'w').write(html)
    print(OUT, len(html))


main()
