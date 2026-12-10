#!/usr/bin/env python3
"""Builds Screen-deck.dc.html (the deck, fanned from its envelope) and Screen-case-board.dc.html (the wall of evidence).
Usage: gen_deck_case.py canvas|repo OUTDIR. Reuses gen_stops.py's card data, card markup and CSS."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
MODE, OUTDIR = sys.argv[1], sys.argv[2]
src = open(os.path.join(HERE, 'gen_stops.py')).read()
cut = src.index("add('<div style=\"position: relative; width: 1280px")
sys.argv = ['gen_stops.py', MODE, '/dev/null']
g = {'__name__': 'stops_lib', '__file__': os.path.join(HERE, 'gen_stops.py')}
exec(compile(src[:cut], 'gen_stops.py', 'exec'), g)
B, CARDS, seg, full_card, stamp, paper_tag, img, torn, scrap = (g[k] for k in ('B', 'CARDS', 'seg', 'full_card', 'stamp', 'paper_tag', 'img', 'torn', 'scrap'))
CSS0 = g['CSS']
JS_CARDVIEW = src[src.index('function cardView'):src.index('class Component extends DCLogic')]
IDS = json.load(open(os.path.join(HERE, 'backdrop_ids.json')))
S = lambda k: B(IDS[k])
CARDS['round'] = dict(name='ROUND AND ROUND', paper='sv', side='bo', type='ECHO', cost=2, kw='BURN', segs=seg('Every card you play this turn echoes next turn.'), art=B('ea6a4dc1'), key='round')
SV_CSS = '''
.pp-sv{background:linear-gradient(135deg,#6e6e6e,#a3a3a3 28%,#7a7a7a 52%,#9c9c9c 76%,#5d5d5d);box-shadow:inset 0 0 0 7px #8c8c8c,inset 0 0 0 9px #575757}
.mk{position:absolute;padding:0;border:0;background:none;cursor:pointer;min-height:30px;z-index:6}
.bone{background:#a89e89}
'''

def page(title, body, js, css):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Courier+Prime&amp;display=swap" rel="stylesheet">
<style>{css}</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{json.dumps({"$preview": {"width": 1280, "height": 720}})}'>
{js}
</script>
</body>
</html>
'''

def strip_btn(label, onclick, cls, x, y, rot=0, aria=None):
    a = f' aria-label="{aria}"' if aria else ''
    return (f'<button class="st-b {{{{{cls}}}}}" onClick="{{{{{onclick}}}}}"{a} style="left: {x}px; top: {y}px; rotate: {rot}deg">'
            f'<span class="st-in" style="clip-path: {scrap()}">{label}</span></button>')

# ====================== DECK ======================
DECK_CSS = CSS0 + SV_CSS + '''
.st-b.lit .st-in{background:#c4c4c4}
.dk{position:absolute;padding:0;border:0;background:none;cursor:pointer;width:104px;height:156px;transition:transform .18s ease-out,opacity .3s;z-index:1}
.dk .sc{transform:scale(.62);transform-origin:0 0;filter:drop-shadow(0 6px 6px rgba(0,0,0,0.8))}
.dk:hover,.dk:focus-visible{transform:translateY(-30px) scale(1.55);z-index:5}
.dk:focus-visible{outline:2px solid #b4b4b4;outline-offset:3px}
.dk.out{opacity:.14;pointer-events:none}
.fan{animation:fan .55s cubic-bezier(.2,.7,.3,1) both}
@keyframes fan{0%{opacity:0;transform:translate(var(--fx),var(--fy)) scale(.3) rotate(-20deg)}100%{opacity:1;transform:none}}
.mem{position:absolute;width:86px;height:124px;box-sizing:border-box;padding:5px;filter:drop-shadow(0 5px 5px rgba(0,0,0,0.8));transition:transform .18s;cursor:default}
.mem:hover{transform:translateY(-16px) scale(1.25);z-index:5}
@media (prefers-reduced-motion: reduce){.fan{animation:none !important}.dk{transition:none}}
'''
DECK = ['jab', 'jab', 'jab', 'jab', 'leanin', 'leanin', 'keepcool', 'keepcool', 'keepcool', 'matchbook', 'dejavu', 'leanon',
        'hook', 'uppercut', 'guard', 'hotel', 'cross', 'brace', 'rhythm', 'round', 'wound', 'wound']
UPPED = {12, 17}   # Hook and Brace are upgraded tonight
SIDE = {k: c.get('side', '') for k, c in CARDS.items()}
MEMS = [('NOT SO SMALL', 'MEANS', 'LOOP 2', 'c2a5b549', 'Moreau'), ('ALIBI IN PIECES', 'MEANS', 'LOOP 3', '1ceef19f', 'Moreau'),
        ('TOO SMOOTH', 'OPPORTUNITY', 'LOOP 3', '6c8aef1b', 'Whitcomb'), ('HOW I DID IT', 'MEANS', 'LOOP 3', 'c2a5b549', 'the final fight')]
H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0">The deck</h1>')
# the envelope, open, top left, with the count
add(f'<div style="position: absolute; left: 26px; top: 36px; transform: rotate(-8deg); filter: drop-shadow(0 8px 8px rgba(0,0,0,0.85))">{img(B("17ab6d"), 0, 0, 96, 136, 0, alt="The deck’s string-tie envelope, opened")}<div style="position: absolute; left: 20px; top: 62px">{stamp("[{{count}}]", 24, -6)}</div></div>')
add(f'<div style="position: absolute; left: 30px; top: 194px; transform: rotate(-2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7))"><div class="grey" style="padding: 9px 14px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', monospace; font-size: 24px; letter-spacing: 2px; color: #151515; line-height: 1">{{{{title}}}}</div></div></div>')
add('<div style="position: absolute; left: 34px; top: 240px; width: 120px">' + stamp('{{sub}}', 13, -2, '#8a8a8a') + '</div>')
# tabs
for i, (k, lab) in enumerate((('all', 'ALL'), ('st', 'STREET'), ('in', 'INTERROGATION'), ('bo', 'BOTH'))):
    add(strip_btn(lab, 'tab_' + k, 'tc_' + k, (170, 236, 342, 516)[i], 12, (-1, 1, -0.5, 1)[i]))
# cards
add('<sc-for list="{{ cards }}" as="c" hint-placeholder-count="22"><button class="dk fan {{c.cls}}" aria-label="{{c.aria}}" style="left: {{c.x}}px; top: {{c.y}}px; --fx: {{c.fx}}px; --fy: {{c.fy}}px; animation-delay: {{c.d}}s"><div class="sc">' + full_card('c.v') + '</div></button></sc-for>')
# memories row
add('<div aria-hidden="true" style="position: absolute; left: 0; top: 556px; width: 1280px; height: 164px; background: linear-gradient(#0e0e0e, #151412)"></div>')
add(f'<div style="position: absolute; left: 30px; top: 574px; transform: rotate(-2deg)"><div class="bone" style="padding: 7px 12px 4px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', monospace; font-size: 18px; letter-spacing: 2px; color: #2a251c; line-height: 1">MEMORIES</div></div></div>')
add('<div style="position: absolute; left: 34px; top: 612px; width: 130px; font-family: \'Courier Prime\', monospace; font-size: 11px; line-height: 14px; color: #8f8778">Kept from every loop. They only join their own fights.</div>')
for i, (n, tag, lp, art, where) in enumerate(MEMS):
    x = 190 + i * 104
    add(f'<div class="mem bone" role="img" aria-label="Memory: {n.title()}, joins {where}" style="left: {x}px; top: 576px; rotate: {(-3, 2, -1, 3)[i]}deg; clip-path: {torn(8, 3, 60 + i)}">'
        f'<div style="font-family: \'28 Days Later\', monospace; font-size: 9px; line-height: 10px; color: #2a251c; height: 20px">{n}</div>'
        f'<div style="position: relative; height: 46px; overflow: hidden; margin-top: 2px"><img src="{B(art)}" alt="" style="width: 100%; height: 100%; object-fit: cover; filter: sepia(.5) brightness(.9) contrast(.9)"><span style="position: absolute; right: 2px; top: 2px; font-family: \'Top Secret\', monospace; font-size: 8px; color: #efefef; background: rgba(10,10,10,.55); padding: 1px 3px">[{tag}]</span></div>'
        f'<div style="margin-top: 4px; font-family: \'Top Secret\', monospace; font-size: 9px; color: #2a251c">[{lp}]</div>'
        f'<div style="margin-top: 3px; font-family: \'Courier Prime\', monospace; font-size: 8px; line-height: 9px; color: #3a3428">{where.capitalize() if where[0].islower() else where}</div></div>')
add(f'<div aria-hidden="true" style="position: absolute; left: 620px; top: 584px; width: 86px; height: 120px; border: 2px dashed #3a372f; box-sizing: border-box"></div><div style="position: absolute; left: 626px; top: 632px">{stamp("[THE NEGATIVE]", 10, -4, "#4a463c")}</div>')
add(strip_btn('BACK', 'back', 'backCls', 1160, 650, -1, 'Back'))
add('<div style="position: absolute; left: 760px; top: 694px; font-family: \'Top Secret\', monospace; font-size: 11px; color: #6a6a6a">[MOCKUP]</div>')
add('<sc-for list="{{ froms }}" as="f" hint-placeholder-count="3"><button class="mk {{f.cls}}" onClick="{{f.go}}" aria-pressed="{{f.on}}" style="left: {{f.x}}px; top: 688px"><span>{{f.t}}</span></button></sc-for>')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0" aria-live="polite">{{say}}</p>')
add('</div>')

DECK_JS = r'''
const D = __DATA__;
''' + JS_CARDVIEW + r'''
const DECK = __DECK__, UPPED = __UPPED__, SIDE = __SIDE__;
const FROMS = [['menu', 'FROM THE MENU'], ['draw', 'IN A FIGHT: DRAW'], ['spike', 'IN A FIGHT: SPIKE']];
class Component extends DCLogic {
  st() { return this.state || {}; }
  renderVals() {
    const s = this.st(), tab = s.tab || 'all', from = s.from || 'menu';
    const v = {};
    let idx = DECK.map((k, i) => i);
    if (from === 'draw') idx = idx.filter(i => i % 3 !== 0);
    if (from === 'spike') idx = idx.filter(i => i % 3 === 0);
    const shown = idx.filter(i => tab === 'all' || SIDE[DECK[i]] === tab || (tab !== 'all' && SIDE[DECK[i]] === 'bo' && false));
    v.cards = idx.map((i, n) => {
      const k = DECK[i], on = tab === 'all' || SIDE[k] === tab;
      const col = n % 9, row = Math.floor(n / 9);
      return { v: cardView(k, UPPED.indexOf(i) >= 0, { plus: UPPED.indexOf(i) >= 0 }), x: 172 + col * 116, y: 70 + row * 164, fx: -150 - col * 116, fy: -40 - row * 164, d: (n * 0.03).toFixed(2),
        cls: on ? '' : 'out', aria: D.cards[k].name + (UPPED.indexOf(i) >= 0 ? ', upgraded' : '') };
    });
    v.count = idx.length;
    v.title = from === 'menu' ? 'THE DECK' : from === 'draw' ? 'DRAW PILE' : 'THE SPIKE';
    v.sub = from === 'menu' ? '[TONIGHT]' : from === 'draw' ? '[NOT IN ORDER]' : '[PLAYED]';
    for (const t of ['all', 'st', 'in', 'bo']) { v['tc_' + t] = tab === t ? 'lit' : ''; v['tab_' + t] = () => this.setState({ tab: t }); }
    v.froms = FROMS.map((f, i) => ({ t: f[1], x: 840 + i * 136, on: from === f[0], cls: from === f[0] ? 'on' : '', go: () => this.setState({ from: f[0], tab: 'all' }) }));
    v.back = () => this.setState({ said: (s.said || 0) + 1 }); v.backCls = '';
    v.say = s.said ? 'Back.' : '';
    return v;
  }
}
'''
DATA = dict(cards=CARDS, edges=g['DATA']['edges'])
DECK_JS = DECK_JS.replace('__DATA__', json.dumps(DATA)).replace('__DECK__', json.dumps(DECK)).replace('__UPPED__', json.dumps(sorted(UPPED))).replace('__SIDE__', json.dumps(SIDE))
# the draw pile shows cards out of order: the sub stamp says so (the real game shuffles them on screen)
open(os.path.join(OUTDIR, 'Screen-deck.dc.html'), 'w').write(page('Screen: deck', '\n'.join(H), DECK_JS, DECK_CSS))

# ====================== CASE BOARD ======================
CASE_CSS = CSS0 + SV_CSS + '''
.pr{position:absolute;padding:0;border:0;background:none;cursor:default;filter:drop-shadow(0 8px 9px rgba(0,0,0,0.85));transition:transform .2s}
.pr.can{cursor:pointer}
.pr.can:hover,.pr.can:focus-visible{transform:translateY(-4px)}
.pr:focus-visible{outline:2px solid #b4b4b4;outline-offset:3px}
.pr .ph{display:block;background:#9a9a9a;padding:5px}
.pr .ph img{display:block;object-fit:cover;filter:grayscale(1) contrast(1.05)}
.pr .nm{position:absolute;left:8px;bottom:-14px;padding:5px 9px 3px;background:#a4a4a4;font-family:'Boston Traffic','Courier New',monospace;font-size:11px;letter-spacing:1px;color:#141414;white-space:nowrap}
.pin{position:absolute;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8a8a8a,#3a3a3a);box-shadow:0 2px 2px rgba(0,0,0,.7);z-index:3}
.note{position:absolute;padding:6px 9px;font-family:'Courier Prime',monospace;font-size:11px;line-height:13px;color:#2a251c;filter:drop-shadow(0 4px 4px rgba(0,0,0,.75));z-index:2}
.lie{position:absolute;padding:5px 9px;background:#7a2420;font-family:'Courier Prime',monospace;font-size:11px;line-height:13px;color:#e3d6d4;filter:drop-shadow(0 4px 4px rgba(0,0,0,.75));z-index:2}
.slot{position:absolute;width:150px;height:184px}
.cm{position:absolute;padding:0;border:0;background:none;width:132px;height:170px;filter:drop-shadow(0 7px 8px rgba(0,0,0,0.85));transition:transform .25s}
.cm.can{cursor:pointer}
.cm.can:hover,.cm.can:focus-visible{transform:translateY(-6px)}
.cm.tied{transform:translateY(-4px) rotate(-1deg)}
.cm:focus-visible{outline:2px solid #b4b4b4;outline-offset:3px}
.who{position:absolute;left:556px;top:200px;width:168px;height:214px}
.str{transition:opacity .4s}
.sw{stroke-dasharray:900;stroke-dashoffset:900;animation:draw .7s ease-out forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.pinned{animation:pinin .5s cubic-bezier(.2,.8,.3,1.2) both}
@keyframes pinin{0%{transform:translateY(-40px) scale(1.15) rotate(-6deg);opacity:0}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion: reduce){.sw{animation:none;stroke-dashoffset:0}.pinned{animation:none}}
'''
SUS = [  # id, name strip, print, x, y, rot, w, h, notes(bone), lies (red), memo stamp
    ('vivian', 'VIVIAN LARK', B('7f90968f'), 90, 70, -4, 150, 112, 'Hotel bar 10:00 to 1:00. Chapel 1:30 to 3:30.', '', '[1 MEMORY]'),
    ('moreau', 'FELIX MOREAU', B('1a2125fa'), 300, 40, 3, 150, 112, 'Studio 10:00 to 1:00. Pub 1:30 to 3:00. Studio again 3:45.', 'Small lie: caught', '[2 MEMORIES]'),
    ('whitcomb', 'LYLE WHITCOMB', S('wall_courier'), 810, 44, -3, 150, 112, 'Courier 10:00 to 2:00. Jazz club front room 2:30 to 5:00.', 'Smooth lie: caught', '[1 MEMORY]'),
    ('deacon', 'THE DEACON', B('a49b3c21'), 1030, 92, 4, 150, 112, 'Back room till 4:00, behind the Choirboy. Chapel 4:30.', '', ''),
    ('shaw', 'MICKEY SHAW', B('a79e106a'), 1060, 330, -2, 150, 112, 'After 3:15. Knew who Crane was before anyone told him.', '', ''),
    ('crane', 'SILAS CRANE', B('511da539'), 70, 340, 2, 150, 112, 'Waterfront, behind Coyle. Dies at 3:15.', '', '[NOT SAVED]'),
    ('nobody', 'THE NOBODY', B('fe8b7a2f'), 280, 380, -3, 140, 104, 'Spotted on a Docks corner. Caught at the scene.', '', '[CAUGHT]'),
]
CLUES = [('motive', 'MOTIVE', 'WHY I DID IT', 'vivian', 'Lark was writing about me.'), ('means', 'MEANS', 'HOW I DID IT', 'moreau', 'I held the lamp while he pasted.'),
         ('opp', 'OPPORTUNITY', 'WHERE I WAS', 'whitcomb', 'The booth across the street.')]
CL_X = {'motive': 380, 'means': 565, 'opp': 750}
H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0">The case board</h1>')
add(f'<img src="{B("0430bc78")}" alt="" aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 1280px; height: 720px">')
add('<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 42%, rgba(0,0,0,0), rgba(0,0,0,0.55))"></div>')
# white string: each clue to the suspect who gave it, and (when tied) to the WHO slot
add('<svg aria-hidden="true" width="1280" height="720" viewBox="0 0 1280 720" style="position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none">'
    '<sc-for list="{{ lines }}" as="l" hint-placeholder-count="3"><line class="sw" x1="{{l.x1}}" y1="{{l.y1}}" x2="{{l.x2}}" y2="{{l.y2}}" stroke="#e6e6e6" stroke-width="1.6" stroke-linecap="round" opacity="0.9"></line></sc-for>'
    '</svg>')
# the suspects' prints
for (sid, nm, srcp, x, y, r, w, h, note, lie, memo) in SUS:
    add(f'<button class="pr {{{{pc_{sid}}}}}" onClick="{{{{pick_{sid}}}}}" aria-label="{nm.title()}{{{{pa_{sid}}}}}" style="left: {x}px; top: {y}px; rotate: {r}deg"><span class="ph" style="clip-path: {torn(8, 1.4, hash(sid) % 50)}"><img src="{srcp}" alt="" style="width: {w}px; height: {h}px"></span><span class="nm" style="clip-path: {scrap()}">{nm}</span></button>')
    add(f'<span class="pin" style="left: {x + w // 2}px; top: {y - 2}px"></span>')
    add(f'<div class="note bone" style="left: {min(x + 30, 1130)}px; top: {y + h + 22}px; width: 140px; rotate: {-r}deg; clip-path: {scrap()}">{note}</div>')
    if lie:
        add(f'<div class="lie" style="left: {x - 20}px; top: {y + 16}px; rotate: {r * 2}deg; clip-path: polygon(0 8%, 30% 0, 62% 6%, 100% 0, 96% 50%, 100% 100%, 58% 92%, 24% 100%, 2% 86%)">{lie}</div>')
    if memo:
        add(f'<div style="position: absolute; left: {x + w - 70}px; top: {y - 14}px; z-index: 3">{stamp(memo, 12, 6, "#c9c1b0")}</div>')
# the WHO slot, centre
add(f'<div class="who"><div aria-hidden="true" style="position: absolute; inset: 0; background: #121212; clip-path: {torn(10, 2, 77)}; box-shadow: inset 0 0 0 2px #2c2c2c"></div>'
    f'<div style="position: absolute; left: 50%; top: -30px; transform: translateX(-50%) rotate(-2deg); z-index: 3"><div class="grey" style="padding: 7px 14px 4px; clip-path: {scrap()}"><div style="font-family: \'Top Secret\', monospace; font-size: 22px; color: #151515; line-height: 1">[WHO]</div></div></div>'
    '<sc-if value="{{ whoEmpty }}" hint-placeholder-val="{{ true }}"><div style="position: absolute; left: 0; right: 0; top: 92px; text-align: center; font-family: \'Courier Prime\', monospace; font-size: 11px; color: #6a6a6a">{{whoHint}}</div></sc-if>'
    '<sc-if value="{{ whoFilled }}" hint-placeholder-val="{{ false }}"><div class="pinned" style="position: absolute; left: 9px; top: 10px; width: 150px; height: 194px; background: #9a9a9a; padding: 5px; box-sizing: border-box; clip-path: ' + torn(8, 1.4, 79) + '"><img src="{{whoSrc}}" alt="{{whoAlt}}" style="display: block; width: 100%; height: 100%; object-fit: cover; object-position: {{whoPos}}; background: #2a2a2a; filter: grayscale(1) contrast(1.05)"></div><span class="pin" style="left: 78px; top: 4px"></span></sc-if>'
    '</div>')
# Kessler's own print: offered once two clues are held, until pinned
add('<sc-if value="{{ offerHim }}" hint-placeholder-val="{{ false }}"><button class="pr can pinned" onClick="{{pinHim}}" aria-label="His own photograph. Pin it in the WHO slot" style="left: 610px; top: 452px; rotate: 6deg; z-index: 4">'
    f'<span class="ph" style="clip-path: {torn(8, 1.4, 81)}"><img src="{B("57c52f92")}" alt="" style="width: 92px; height: 108px; background: #2a2a2a; object-fit: contain"></span><span class="nm" style="clip-path: {scrap()}">PIN IT</span></button></sc-if>')
# the clue strip along the bottom
add(f'<div aria-hidden="true" style="position: absolute; left: 340px; top: 500px; width: 600px; height: 214px; background: #161514; clip-path: {torn(14, 2, 90)}; filter: drop-shadow(0 -6px 10px rgba(0,0,0,0.7))"></div>')
for k, tag, name, frm, line in CLUES:
    x = CL_X[k]
    add(f'<div style="position: absolute; left: {x + 4}px; top: 508px; font-family: \'Boston Traffic\', monospace; font-size: 11px; letter-spacing: 1px; color: #8a8a8a">{tag}</div>')
    add(f'<sc-if value="{{{{ has_{k} }}}}" hint-placeholder-val="{{{{ true }}}}"><button class="cm {{{{cc_{k}}}}}" onClick="{{{{tie_{k}}}}}" aria-label="{{{{ca_{k}}}}}" style="left: {x}px; top: 528px; rotate: {(-2, 1, 3)[CLUES.index((k, tag, name, frm, line))]}deg">'
        f'<span class="bone" style="display: block; width: 132px; height: 170px; box-sizing: border-box; padding: 7px; clip-path: {torn(8, 3, 95 + len(k))}; text-align: left">'
        f'<span style="display: block; font-family: \'28 Days Later\', monospace; font-size: 12px; color: #2a251c; line-height: 13px">{name}</span>'
        f'<span style="display: inline-block; margin-top: 6px; font-family: \'Top Secret\', monospace; font-size: 13px; color: #efefef; background: #1c1c1c; padding: 2px 5px">[{tag}]</span>'
        f'<span style="display: block; margin-top: 8px; font-family: \'Courier Prime\', monospace; font-size: 11px; line-height: 13px; color: #2a251c">{line}</span>'
        f'<span style="display: block; margin-top: 8px; font-family: \'Top Secret\', monospace; font-size: 9px; color: #4a4336">[CLUE MEMORY]</span></span></button></sc-if>')
    add(f'<sc-if value="{{{{ no_{k} }}}}" hint-placeholder-val="{{{{ false }}}}"><div aria-hidden="true" style="position: absolute; left: {x}px; top: 528px; width: 132px; height: 170px; border: 2px dashed #3d3b36; box-sizing: border-box"></div></sc-if>')
# the result / instructions
add('<div style="position: absolute; left: 560px; top: 432px; width: 160px; text-align: center; z-index: 4">' + stamp('{{verdict}}', 14, -2, '{{verdictColor}}') + '</div>')
add('<div style="position: absolute; left: 1000px; top: 540px; width: 240px; z-index: 3">' + stamp('{{step}}', 12, -1, '#a4a4a4') + '</div>')
# the Negative's slot and loop state, bottom right; stage and loop top centre
add(f'<div aria-hidden="true" style="position: absolute; left: 1010px; top: 580px; width: 96px; height: 120px; border: 2px dashed #4a4640; box-sizing: border-box"></div><div style="position: absolute; left: 1016px; top: 630px">{stamp("[THE NEGATIVE]", 10, -4, "#6a645a")}</div>')
add(f'<div style="position: absolute; left: 1120px; top: 600px; width: 130px" class="note bone">That night. 3 of 7 seen.</div>')
add(f'<div style="position: absolute; left: 556px; top: 12px">{stamp("[LOOP 5] [STAGE 2]", 15, -1, "#b4b4b4")}</div>')
add(strip_btn('BACK', 'back', 'backCls', 40, 640, -1, 'Back'))
add('<div style="position: absolute; left: 30px; top: 694px; font-family: \'Top Secret\', monospace; font-size: 11px; color: #6a6a6a; z-index: 6">[MOCKUP]</div>')
add('<sc-for list="{{ scs }}" as="c" hint-placeholder-count="3"><button class="mk {{c.cls}}" onClick="{{c.go}}" aria-pressed="{{c.on}}" style="left: {{c.x}}px; top: 688px"><span>{{c.t}}</span></button></sc-for>')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0" aria-live="polite">{{say}}</p>')
add('</div>')

SUSJ = {s[0]: dict(name=s[1].title(), src=s[2], cx=s[3] + s[6] // 2 + 5, cy=s[4] + s[7] // 2 + 5) for s in SUS}
CASE_JS = r'''
const SUS = __SUS__, CLUES = __CLUES__, CLX = __CLX__, HIM = '__HIM__';
const SC = [['one', 'ONE CLUE'], ['two', 'TWO CLUES'], ['three', 'ALL THREE']];
class Component extends DCLogic {
  st() { return this.state || {}; }
  go(k) { this.setState({ sc: k, who: null, tied: {}, done: false }); }
  componentDidMount() { if (!this.st().sc) this.go('three'); }
  renderVals() {
    const s = this.st(), sc = s.sc || 'three', tied = s.tied || {};
    const have = sc === 'one' ? ['means'] : sc === 'two' ? ['motive', 'means'] : ['motive', 'means', 'opp'];
    const v = {};
    const n = have.length;
    const who = s.who; // null, 'him', or a suspect id
    const canPin = n >= 2 && !who;
    const choosing = n >= 3 && !s.done;
    v.offerHim = n >= 2 && who !== 'him' && !s.done;
    v.pinHim = () => { if (this.st().done) return; this.setState({ who: 'him', tied: {} }); };
    for (const id in SUS) {
      const can = choosing && who !== id;
      v['pc_' + id] = can ? 'can' : '';
      v['pa_' + id] = can ? ': pin this photo in the WHO slot instead' : '';
      v['pick_' + id] = () => { if (!can) return; this.setState({ who: id, tied: {} }); };
    }
    v.whoEmpty = !who; v.whoFilled = !!who;
    v.whoHint = n < 2 ? 'Nothing fits here yet.' : 'One photograph is left to pin.';
    v.whoSrc = who === 'him' ? HIM : who ? SUS[who].src : HIM;
    v.whoAlt = who === 'him' ? 'His own photograph, hat brim down' : who ? SUS[who].name : '';
    v.whoPos = who === 'him' ? '50% 30%' : '50% 50%';
    const lines = [];
    for (const c of CLUES) {
      const k = c[0], hasIt = have.indexOf(k) >= 0, src = SUS[c[3]];
      v['has_' + k] = hasIt; v['no_' + k] = !hasIt;
      if (hasIt) lines.push({ x1: CLX[k] + 66, y1: 530, x2: src.cx, y2: src.cy });
      const canTie = hasIt && n >= 3 && !!who && !tied[k] && !s.done;
      v['cc_' + k] = tied[k] ? 'tied' : canTie ? 'can' : '';
      v['ca_' + k] = c[2] + (tied[k] ? ', tied to the WHO slot' : canTie ? ': tie it to the WHO slot with white string' : '');
      v['tie_' + k] = () => {
        if (!canTie) return;
        const t = Object.assign({}, tied); t[k] = true;
        const all = CLUES.every(cc => t[cc[0]]);
        this.setState({ tied: t, done: all });
      };
      if (tied[k]) lines.push({ x1: CLX[k] + 66, y1: 530, x2: 640, y2: 300 });
    }
    v.lines = lines;
    const wrong = s.done && who !== 'him';
    v.verdict = s.done ? (wrong ? '[WRONG] [THE KILLER CHANGES]' : '[ACCUSED] [THE PRECINCT OPENS AFTER 3:15]') : (who === 'him' && n === 2 ? '[PINNED]' : '');
    v.verdictColor = wrong ? '#b04a44' : '#d8d8d8';
    v.step = n === 1 ? '[1 OF 3] Break the others.' : n === 2 ? (who ? '[2 OF 3] The accusation needs the third.' : '[2 OF 3] One photograph is left.') : s.done ? '' : (who ? '[3 OF 3] Tie each clue to the WHO slot.' : '[3 OF 3] Pin a photograph, then tie the clues.');
    v.scs = SC.map((c, i) => ({ t: c[1], x: 110 + i * 96, on: sc === c[0], cls: sc === c[0] ? 'on' : '', go: () => this.go(c[0]) }));
    v.back = () => this.setState({ said: (s.said || 0) + 1 }); v.backCls = '';
    v.say = s.done ? (wrong ? 'Wrong accusation. The killer changes.' : 'Accused. The precinct opens after 3:15.') : '';
    return v;
  }
}
'''
CASE_JS = (CASE_JS.replace('__SUS__', json.dumps(SUSJ)).replace('__CLUES__', json.dumps(CLUES)).replace('__CLX__', json.dumps(CL_X))
           .replace('__HIM__', B('57c52f92')))
open(os.path.join(OUTDIR, 'Screen-case-board.dc.html'), 'w').write(page('Screen: case board', '\n'.join(H), CASE_JS, CASE_CSS))
print('ok')
