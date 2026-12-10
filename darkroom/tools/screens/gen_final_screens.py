#!/usr/bin/env python3
"""Builds Screen-pause-settings-endings.dc.html and Screen-final-fight.dc.html.
Usage: gen_final_screens.py canvas|repo OUTDIR. Reuses gen_stops.py's helpers and CSS."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
MODE, OUTDIR = sys.argv[1], sys.argv[2]
src = open(os.path.join(HERE, 'gen_stops.py')).read()
cut = src.index("add('<div style=\"position: relative; width: 1280px")
sys.argv = ['gen_stops.py', MODE, '/dev/null']
g = {'__name__': 'stops_lib', '__file__': os.path.join(HERE, 'gen_stops.py')}
exec(compile(src[:cut], 'gen_stops.py', 'exec'), g)
B, stamp, paper_tag, torn, scrap = (g[k] for k in ('B', 'stamp', 'paper_tag', 'torn', 'scrap'))
CSS0 = g['CSS']
IDS = json.load(open(os.path.join(HERE, 'backdrop_ids.json')))
S = lambda k: B(IDS[k])
FIG = B('1cf8ede9')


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


COMMON = '''
.bone{background:#a89e89}
.mk{position:absolute;padding:0;border:0;background:none;cursor:pointer;min-height:30px;z-index:9}
.ph{position:absolute;inset:0;animation:fadein .35s both}
@keyframes fadein{from{opacity:0}to{opacity:1}}
.pin{position:absolute;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8a8a8a,#3a3a3a);box-shadow:0 2px 2px rgba(0,0,0,.7);z-index:4}
'''


def strip(label, onclick, x, y, rot=0, cls=''):
    return (f'<button class="st-b {cls}" onClick="{{{{{onclick}}}}}" style="left: {x}px; top: {y}px; rotate: {rot}deg; z-index: 6">'
            f'<span class="st-in" style="clip-path: {scrap()}">{label}</span></button>')


# =============== 7: PAUSE, SETTINGS, ENDINGS ===============
ENDINGS = [('CONFESSION', 'eda24950'), ('TOO LATE', '84783f09'), ('BURNED', '67c7a3e6'), ('THE NEW FIXER', '52fcf965'), ('SILENT DAWN', '83f11ec5'),
           ('SILENCED', '99498d14'), ('HALF TRUTH', '2ea94a90'), ('TOO MANY LOOPS', 'de28550c'), ('ERASED', '0ae69f67')]
P_CSS = CSS0 + COMMON + '''
.box{display:inline-block;padding:0 2px;border:0;background:none;cursor:pointer;font-family:'Top Secret',monospace;font-size:19px;color:#1a1a1a;min-width:34px;min-height:32px}
.box:focus-visible{outline:2px solid #3a3a3a;outline-offset:2px}
.form{position:absolute;left:250px;top:40px;width:780px;height:610px;background:#b0b0b0;filter:drop-shadow(0 14px 16px rgba(0,0,0,0.85));
  background-image:repeating-linear-gradient(0deg,transparent 0 47px,rgba(60,60,60,.25) 47px 48px)}
.row{position:absolute;left:46px;display:flex;align-items:center;gap:18px}
.lab{width:220px;font-family:'Courier Prime',monospace;font-size:16px;color:#222}
.opt{display:inline-flex;align-items:center;gap:4px;font-family:'Courier Prime',monospace;font-size:13px;color:#2a2a2a}
.pr{position:absolute;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 8px 9px rgba(0,0,0,0.85));transform-origin:50% 0;animation:sway 5s ease-in-out infinite alternate;z-index:2}
.pr:focus-visible{outline:2px solid #b4b4b4;outline-offset:3px}
.pr .ph2{display:block;width:150px;height:190px;background:#9a9a9a;padding:5px;box-sizing:border-box}
.pr .ph2 img{width:100%;height:100%;object-fit:cover;display:block}
.blank{width:100%;height:100%;background:#8b8b8b;background-image:radial-gradient(rgba(70,70,70,.25) 1px,transparent 1.5px);background-size:5px 5px;position:relative}
.blank span{position:absolute;left:8px;bottom:6px;font-family:'Top Secret',monospace;font-size:14px;color:#5c5c5c}
.peg{position:absolute;width:12px;height:30px;background:#6b6b6b;border-radius:2px;box-shadow:0 2px 3px rgba(0,0,0,.7);z-index:3}
@keyframes sway{from{rotate:-1.2deg}to{rotate:1.2deg}}
.lift{position:absolute;left:390px;top:30px;width:420px;filter:drop-shadow(0 18px 20px rgba(0,0,0,0.9));animation:liftin .35s cubic-bezier(.2,.8,.3,1.1) both;z-index:7}
@keyframes liftin{from{transform:scale(.5) translateY(80px);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion: reduce){.pr{animation:none}.lift{animation:none}}
'''
H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0">{{h1}}</h1>')
# --- pause ---
add('<sc-if value="{{ isPause }}" hint-placeholder-val="{{ true }}"><div class="ph">'
    f'<img src="{B("0430bc78")}" alt="" style="position: absolute; inset: 0; width: 1280px; height: 720px; filter: brightness(.35)">'
    f'<img src="{B("ea56a26e")}" alt="His pocket notebook, open" style="position: absolute; left: 200px; top: 40px; width: 880px; height: 673px; filter: drop-shadow(0 16px 18px rgba(0,0,0,0.9))">'
    '<div aria-hidden="true" style="position: absolute; left: 640px; top: 90px; width: 2px; height: 590px; background: linear-gradient(rgba(40,40,40,.0), rgba(40,40,40,.45), rgba(40,40,40,.0))"></div>'
    f'<div style="position: absolute; left: 260px; top: 110px; display: flex; flex-direction: column; gap: 14px">'
    f'{stamp("[LOOP 4]", 30, -2)}{stamp("[2:47 A.M.]", 24, 1)}{stamp("[HEAT 3]", 22, -1)}'
    '<div style="width: 330px; margin-top: 10px; font-family: \'Courier Prime\', monospace; font-size: 15px; line-height: 20px; color: #262626">3. Moreau, the pub. Two lies caught.<br>4. Street fight, the Docks. Won.<br>5. Flashback. Scene 3.</div></div>'
    f'<div style="position: absolute; left: 266px; top: 440px; width: 320px; padding: 12px 14px; background: #191919; font-family: \'Courier Prime\', monospace; font-size: 14px; line-height: 19px; color: #e2e2e2; transform: rotate(-2deg); clip-path: {torn(8, 2, 93)}; filter: drop-shadow(0 6px 7px rgba(0,0,0,0.8))">There\'s a man up in the Hills who still develops late. Ask him what he pasted.</div><span class="pin" style="left: 420px; top: 436px"></span>'
    + strip('RESUME', 'resume', 700, 120, -1) + strip('DECK', 'nop', 700, 200, 1) + strip('CASE BOARD', 'nop', 700, 280, -1.5)
    + strip('SETTINGS', 'toSettings', 700, 360, 1) + strip('QUIT TO TITLE', 'nop', 700, 440, -1) +
    '</div></sc-if>')
# --- settings ---
ROWS = [('music', 'Music', 'lv'), ('sound', 'Sound', 'lv'), ('text', 'Text speed', ['SLOW', 'NORMAL', 'FAST', 'AT ONCE']),
        ('motion', 'Paper motion', ['FULL', 'LESS', 'NONE']), ('shake', 'Screen shake', ['ON', 'OFF']), ('glow', 'Safelight glow', 'lv'),
        ('shapes', 'Shapes with colors', ['ON', 'OFF']), ('full', 'Full screen', ['ON', 'OFF'])]
add('<sc-if value="{{ isSettings }}" hint-placeholder-val="{{ false }}"><div class="ph">'
    f'<img src="{B("0430bc78")}" alt="" style="position: absolute; inset: 0; width: 1280px; height: 720px; filter: brightness(.3)">'
    f'<div class="form" style="clip-path: {torn(14, 0.8, 99)}">'
    '<div style="position: absolute; left: 46px; top: 26px; font-family: \'28 Days Later\', monospace; font-size: 30px; letter-spacing: 2px; color: #161616">SETTINGS</div>'
    f'<div style="position: absolute; right: 40px; top: 30px">{stamp("[FORM 6]", 16, 3, "#3a3a3a")}</div>'
    + ''.join(f'<div class="row" style="top: {96 + i * 56}px"><span class="lab">{lab}</span><span style="display: flex; gap: 10px"><sc-for list="{{{{ s_{k} }}}}" as="o" hint-placeholder-count="4"><span class="opt"><button class="box" onClick="{{{{o.go}}}}" aria-label="{lab}: {{{{o.aria}}}}" aria-pressed="{{{{o.on}}}}">{{{{o.box}}}}</button>{{{{o.t}}}}</span></sc-for></span></div>'
              for i, (k, lab, _) in enumerate(ROWS)) +
    '<div style="position: absolute; left: 46px; bottom: 22px; font-family: \'Courier Prime\', monospace; font-size: 12px; color: #444">FILE NO ____ &nbsp;&nbsp; DATE ____ &nbsp;&nbsp; SIGNED ____________</div>'
    '</div>' + strip('BACK', 'toPause', 1060, 600, -1) + '</div></sc-if>')
# --- endings gallery ---
add('<sc-if value="{{ isEndings }}" hint-placeholder-val="{{ false }}"><div class="ph">'
    '<svg aria-hidden="true" width="1280" height="720" style="position: absolute; left: 0; top: 0"><path d="M -10 70 Q 640 130 1290 60" stroke="#6a6a6a" stroke-width="1.6" fill="none"/><path d="M -10 360 Q 640 420 1290 355" stroke="#6a6a6a" stroke-width="1.6" fill="none"/></svg>'
    f'<div style="position: absolute; left: 40px; top: 18px; transform: rotate(-2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7)); z-index: 3"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', monospace; font-size: 26px; letter-spacing: 2px; color: #151515; line-height: 1">ENDINGS</div></div></div>'
    f'<div style="position: absolute; left: 1110px; top: 20px; z-index: 3">{stamp("[{{found}} OF 9]", 22, 3, "#a4a4a4")}</div>'
    '<sc-for list="{{ prints }}" as="p" hint-placeholder-count="9"><span class="peg" style="left: {{p.px}}px; top: {{p.py}}px"></span>'
    '<button class="pr" onClick="{{p.go}}" aria-label="{{p.aria}}" style="left: {{p.x}}px; top: {{p.y}}px; animation-delay: {{p.d}}s"><span class="ph2" style="clip-path: ' + torn(8, 1.2, 101) + '">'
    '<sc-if value="{{ p.got }}" hint-placeholder-val="{{ true }}"><img src="{{p.src}}" alt=""></sc-if>'
    '<sc-if value="{{ p.no }}" hint-placeholder-val="{{ false }}"><span class="blank"><span>[{{p.n}}]</span></span></sc-if></span></button></sc-for>'
    '<sc-if value="{{ lifted }}" hint-placeholder-val="{{ false }}"><div aria-hidden="true" style="position: absolute; inset: 0; background: rgba(8,8,8,0.7); z-index: 6"></div>'
    '<button class="lift" onClick="{{drop}}" aria-label="Put it back" style="padding: 0; border: 0; background: none; cursor: pointer"><span style="display: block; background: #9a9a9a; padding: 8px; clip-path: ' + torn(9, 1, 103) + '"><img src="{{liftSrc}}" alt="{{liftAlt}}" style="display: block; width: 404px; height: 510px; object-fit: cover"></span>'
    f'<span style="display: block; margin: 10px auto 0; width: max-content">{stamp("[{{liftName}}]", 24, -1, "#b4b4b4")}</span></button></sc-if>'
    '</div></sc-if>')
add('<div style="position: absolute; left: 30px; top: 694px; font-family: \'Top Secret\', monospace; font-size: 11px; color: #6a6a6a; z-index: 9">[MOCKUP]</div>')
add('<sc-for list="{{ scs }}" as="c" hint-placeholder-count="4"><button class="mk {{c.cls}}" onClick="{{c.go}}" aria-pressed="{{c.on}}" style="left: {{c.x}}px; top: 688px"><span>{{c.t}}</span></button></sc-for>')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0" aria-live="polite">{{say}}</p>')
add('</div>')
EJ = [dict(name=n, src=B(i)) for n, i in ENDINGS]
P_JS = r'''
const END = __END__, ROWS = __ROWS__;
const FOUND_SOME = [0, 2, 4, 6];
class Component extends DCLogic {
  st() { return this.state || {}; }
  componentDidMount() { if (!this.st().view) this.setState({ view: 'pause', set: { music: 3, sound: 4, text: 1, motion: 0, shake: 0, glow: 2, shapes: 1, full: 1 }, all: false }); }
  renderVals() {
    const s = this.st(), view = s.view || 'pause', set = s.set || {}, v = {};
    v.isPause = view === 'pause'; v.isSettings = view === 'settings'; v.isEndings = view === 'endings';
    v.h1 = view === 'pause' ? 'Paused' : view === 'settings' ? 'Settings' : 'Endings';
    v.resume = () => this.setState({ said: 'Resumed.' }); v.nop = () => {};
    v.toSettings = () => this.setState({ view: 'settings' }); v.toPause = () => this.setState({ view: 'pause' });
    for (const r of ROWS) {
      const k = r[0], opts = r[2] === 'lv' ? ['1', '2', '3', '4', '5'] : r[2];
      v['s_' + k] = opts.map((t, i) => ({ box: (r[2] === 'lv' ? i <= (set[k] || 0) : i === (set[k] || 0)) ? '[X]' : '[ ]', t: r[2] === 'lv' ? '' : t,
        on: i === (set[k] || 0), aria: r[2] === 'lv' ? 'level ' + (i + 1) + ' of 5' : t.toLowerCase(),
        go: () => { const n = Object.assign({}, this.st().set); n[k] = i; this.setState({ set: n }); } }));
    }
    const got = (i) => s.all || FOUND_SOME.indexOf(i) >= 0;
    v.found = END.filter((e, i) => got(i)).length;
    v.prints = END.map((e, i) => {
      const top = i < 5, j = top ? i : i - 5, x = top ? 90 + j * 228 : 200 + j * 228, y = top ? 92 + Math.round(Math.sin((j + .5) / 5 * Math.PI) * 26) : 384 + Math.round(Math.sin((j + .5) / 4 * Math.PI) * 26);
      return { x, y, px: x + 69, py: y - 18, d: (i * .37).toFixed(2), src: e.src, got: got(i), no: !got(i), n: i + 1,
        aria: got(i) ? e.name.toLowerCase() + ', open it' : 'Ending ' + (i + 1) + ', not found yet',
        go: () => { if (got(i)) this.setState({ lift: i }); } };
    });
    const L = s.lift; v.lifted = L != null; v.liftSrc = L != null ? END[L].src : END[0].src; v.liftName = L != null ? END[L].name : ''; v.liftAlt = L != null ? 'The ' + END[L].name.toLowerCase() + ' ending photo' : '';
    v.drop = () => this.setState({ lift: null });
    const SC = [['pause', 'PAUSE'], ['settings', 'SETTINGS'], ['endings', 'ENDINGS'], ['all', 'ALL NINE FOUND']];
    v.scs = SC.map((c, i) => { const on = c[0] === 'all' ? !!s.all : view === c[0]; return { t: c[1], x: 110 + i * 100, on, cls: on ? 'on' : '', go: () => c[0] === 'all' ? this.setState({ all: !s.all, lift: null }) : this.setState({ view: c[0], lift: null }) }; });
    v.say = s.said || '';
    return v;
  }
}
'''.replace('__END__', json.dumps(EJ)).replace('__ROWS__', json.dumps(ROWS))
open(os.path.join(OUTDIR, 'Screen-pause-settings-endings.dc.html'), 'w').write(page('Screen: pause, settings and endings', '\n'.join(H), P_JS, P_CSS))

# =============== 8: THE FINAL FIGHT ===============
F_CSS = CSS0 + COMMON + '''
.mc{position:absolute;width:124px;height:186px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 8px 9px rgba(0,0,0,0.85));transition:transform .2s;z-index:5}
.mc:hover,.mc:focus-visible{transform:translateY(-22px) scale(1.12)}
.mc:focus-visible{outline:2px solid #b4b4b4;outline-offset:3px}
.mc.gone{opacity:0;pointer-events:none;transform:translate(var(--tx),var(--ty)) scale(.8);transition:transform .5s,opacity .5s .4s}
.mc .in{display:block;width:100%;height:100%;box-sizing:border-box;padding:7px;text-align:left}
.mc .nm{display:block;font-family:'28 Days Later',monospace;font-size:12px;line-height:13px;height:28px;color:#1c1c1c}
.mc .ar{display:block;height:70px;margin-top:3px;overflow:hidden;position:relative}
.mc .ar img{width:100%;height:100%;object-fit:cover}
.mc .tg{position:absolute;right:3px;top:3px;font-family:'Top Secret',monospace;font-size:10px;color:#efefef;background:rgba(10,10,10,.6);padding:1px 3px}
.mc .ty{display:block;margin-top:6px;font-family:'Boston Traffic',monospace;font-size:10px;letter-spacing:1px;color:#2a2a2a}
.mc .ru{display:block;margin-top:4px;font-family:'Courier Prime',monospace;font-size:10px;line-height:12px;color:#2a2a2a}
.np{background:#8e8e8e}
.laid{position:absolute;width:110px;height:76px;filter:drop-shadow(0 5px 6px rgba(0,0,0,0.85));animation:lay .45s cubic-bezier(.2,.8,.3,1.1) both;z-index:3}
@keyframes lay{from{transform:translateY(160px) rotate(10deg);opacity:0}to{opacity:1}}
.bub{position:absolute;padding:8px 12px;background:#7a2420;font-family:'Courier Prime',monospace;font-size:13px;line-height:16px;color:#e3d6d4;filter:drop-shadow(0 5px 6px rgba(0,0,0,0.8));z-index:3;transition:opacity .4s,transform .4s}
.bub.crack{opacity:0;transform:scale(1.15) rotate(6deg)}
.dmg{position:absolute;z-index:8;animation:pop .9s ease-out both}
@keyframes pop{0%{transform:scale(.4);opacity:0}25%{transform:scale(1.15);opacity:1}100%{transform:translateY(-30px);opacity:0}}
.sw{stroke-dasharray:900;stroke-dashoffset:900;animation:draw .6s ease-out forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.half{position:absolute;inset:0;z-index:7}
.half.l.go{animation:tl 1.1s cubic-bezier(.5,0,.8,.4) forwards}
.half.r.go{animation:tr 1.1s cubic-bezier(.5,0,.8,.4) forwards}
@keyframes tl{to{transform:translate(-760px,60px) rotate(-9deg)}}
@keyframes tr{to{transform:translate(760px,40px) rotate(8deg)}}
.paste{position:absolute;animation:pastein .5s cubic-bezier(.2,.8,.3,1.2) both;filter:drop-shadow(0 6px 7px rgba(0,0,0,0.8))}
@keyframes pastein{from{transform:scale(1.4) rotate(-12deg);opacity:0}to{opacity:1}}
.hisdirty{position:absolute;left:880px;top:40px;width:132px;height:198px;box-sizing:border-box;padding:7px;background:#8e8e8e;filter:drop-shadow(0 8px 9px rgba(0,0,0,0.85));z-index:4;animation:fadein .4s both}
.hisdirty::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 18px 8px rgba(122,30,26,.75)}
.throw{animation:throw .6s ease-in forwards}
@keyframes throw{to{transform:translate(-560px,250px) rotate(-30deg) scale(.6);opacity:0}}
.confess{position:absolute;left:530px;top:170px;width:220px;height:330px;padding:0;border:0;background:none;cursor:pointer;z-index:8;animation:rise 1.4s cubic-bezier(.2,.8,.3,1) both;filter:drop-shadow(0 0 26px rgba(235,235,235,0.35)) drop-shadow(0 14px 16px rgba(0,0,0,0.9))}
.confess:focus-visible{outline:2px solid #e8e8e8;outline-offset:4px}
@keyframes rise{from{transform:translateY(320px);opacity:0}to{opacity:1}}
.fade{animation:greyout 1s forwards}
@keyframes greyout{to{filter:grayscale(1) brightness(.4)}}
@media (prefers-reduced-motion: reduce){.half.go{animation-duration:.01s}.confess{animation:none}}
'''


def card(cls, name, art, typ, rules, tag='', paper='bone'):
    t = f'<span class="tg">[{tag}]</span>' if tag else ''
    return (f'<span class="in {paper}" style="clip-path: {torn(7, 3, hash(name) % 90)}"><span class="nm">{name}</span>'
            f'<span class="ar"><img src="{art}" alt="">{t}</span><span class="ty">{typ}</span><span class="ru">{rules}</span></span>')


def denial_scene():
    """phase 1: first person across the precinct table"""
    o = []
    o.append(f'<img src="{S("pl_precinct")}" alt="" style="position: absolute; left: -20px; top: -40px; width: 1320px; height: 500px; object-fit: cover; filter: grayscale(1) brightness(.35)">')
    o.append('<div aria-hidden="true" style="position: absolute; left: 340px; top: -40px; width: 600px; height: 560px; background: radial-gradient(ellipse 50% 60% at 50% 30%, rgba(200,200,200,0.22), rgba(0,0,0,0) 70%)"></div>')
    # his old self in the chair, waist up
    o.append(f'<img src="{FIG}" alt="His old self, a faceless man in a hat and coat, across the table" style="position: absolute; left: 470px; top: 70px; width: 340px; height: 400px; object-fit: cover; object-position: 50% 0; filter: brightness(.75)">')
    o.append('<sc-if value="{{ pCoat }}" hint-placeholder-val="{{ false }}">' + f'<img class="paste" src="{B("934697ec")}" alt="" style="left: 520px; top: 228px; width: 250px; height: 220px">' + '</sc-if>')
    o.append('<sc-if value="{{ pHat }}" hint-placeholder-val="{{ false }}">' + f'<img class="paste" src="{B("f1f7c9a4")}" alt="" style="left: 556px; top: 52px; width: 176px; height: 130px">' + '</sc-if>')
    o.append('<sc-if value="{{ pFace }}" hint-placeholder-val="{{ false }}">' + f'<img class="paste" src="{B("57c52f92")}" alt="" style="left: 574px; top: 86px; width: 130px; height: 154px">' + '</sc-if>')
    # the table
    o.append(f'<img src="{B("55255766")}" alt="" style="position: absolute; left: -24px; top: 440px; width: 1330px; height: 70px; object-fit: cover; filter: brightness(.8)">')
    o.append('<div aria-hidden="true" style="position: absolute; left: 0; top: 500px; width: 1280px; height: 220px; background: linear-gradient(#1c1c1c, #0c0c0c)"></div>')
    # name and composure
    o.append(f'<div style="position: absolute; left: 860px; top: 30px; transform: rotate(2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7))"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', monospace; font-size: 24px; letter-spacing: 2px; color: #151515; line-height: 1">HIS OLD SELF</div></div></div>')
    o.append(f'<div style="position: absolute; left: 864px; top: 80px; width: 260px; height: 22px; background: #2a2a2a"></div><div style="position: absolute; left: 864px; top: 80px; width: {{{{compW}}}}px; height: 22px; background: #9a9a9a; clip-path: {torn(10, 6, 7)}; transition: width .6s"></div>')
    o.append(f'<div style="position: absolute; left: 864px; top: 106px">{stamp("COMPOSURE [{{comp}}]", 15, -1, "#b4b4b4")}</div>')
    # the shown denial on the table, and the told one beside him
    o.append('<div class="bub {{shownCls}}" style="left: 520px; top: 460px; rotate: -2deg; clip-path: polygon(0 8%, 30% 0, 62% 6%, 100% 0, 96% 50%, 100% 100%, 58% 92%, 24% 100%, 2% 86%)"><span style="font-family: \'Boston Traffic\', monospace; letter-spacing: 1px">{{shownT}}</span> <span style="font-family: \'Top Secret\', monospace; color: #efefef">[{{shownTag}}]</span> <span style="font-family: \'Top Secret\', monospace">BLOCKS [12]</span></div>')
    o.append('<div class="bub {{toldCls}}" style="left: 830px; top: 190px; width: 220px; rotate: 3deg; clip-path: polygon(0 8%, 30% 0, 62% 6%, 100% 0, 96% 50%, 100% 100%, 58% 92%, 24% 100%, 2% 86%)">I was never there. <span style="font-family: \'Top Secret\', monospace; color: #efefef">[OPPORTUNITY]</span></div>')
    # the clock on the wall
    o.append('<div style="position: absolute; left: 140px; top: 40px; width: 96px; height: 96px; filter: drop-shadow(0 6px 7px rgba(0,0,0,0.75))">' + f'<img src="{B("cdd0cc")}" alt="" style="width: 96px; height: 96px"></div>' + paper_tag(stamp('[4:52 A.M.]', 15), 136, 140, -2, w=104))
    # laid clue cards and the white string
    o.append('<sc-for list="{{ laid }}" as="l" hint-placeholder-count="0"><div class="laid bone" style="left: {{l.x}}px; top: 560px; rotate: {{l.r}}deg; clip-path: ' + torn(6, 4, 33) + '"><div style="margin: 7px; font-family: \'28 Days Later\', monospace; font-size: 11px; color: #2a251c">{{l.n}}</div><div style="margin: 0 7px; font-family: \'Top Secret\', monospace; font-size: 11px; color: #efefef; background: #1c1c1c; display: inline-block; padding: 1px 4px">[{{l.t}}]</div></div></sc-for>')
    o.append('<sc-if value="{{ accuse }}" hint-placeholder-val="{{ false }}"><svg aria-hidden="true" width="1280" height="720" style="position: absolute; left: 0; top: 0; z-index: 4; pointer-events: none">'
             '<line class="sw" x1="425" y1="600" x2="615" y2="600" stroke="#e6e6e6" stroke-width="1.8"/><line class="sw" x1="615" y1="600" x2="805" y2="600" stroke="#e6e6e6" stroke-width="1.8" style="animation-delay:.2s"/>'
             '<line class="sw" x1="425" y1="590" x2="640" y2="250" stroke="#e6e6e6" stroke-width="1.6" style="animation-delay:.45s"/><line class="sw" x1="615" y1="590" x2="640" y2="250" stroke="#e6e6e6" stroke-width="1.6" style="animation-delay:.55s"/><line class="sw" x1="805" y1="590" x2="640" y2="250" stroke="#e6e6e6" stroke-width="1.6" style="animation-delay:.65s"/></svg></sc-if>')
    return ''.join(o)


H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0">The final fight: his old self</h1>')
# phase 2 underneath (side view on the precinct steps)
add('<sc-if value="{{ showAnger }}" hint-placeholder-val="{{ false }}"><div class="ph {{angerFade}}">'
    f'<img src="{S("sky_5am")}" alt="" style="position: absolute; left: -34px; top: -10px; width: 1340px; height: 250px">'
    f'<img src="{S("pl_precinct")}" alt="" style="position: absolute; left: -20px; top: 92px; width: 1320px; height: 370px">'
    f'<img src="{S("gr_precinct")}" alt="" style="position: absolute; left: -25px; top: 438px; width: 1330px; height: 120px; object-fit: cover">'
    f'<img src="{FIG}" alt="Kessler (stand-in figure)" style="position: absolute; left: 200px; top: 196px; width: 222px; height: 360px; object-fit: cover; object-position: 50% 0">'
    f'<div style="position: absolute; left: 850px; top: 186px; width: 236px; height: 372px; transform: scaleX(-1)"><img src="{FIG}" alt="" style="width: 236px; height: 372px; object-fit: cover; object-position: 50% 0">'
    f'<img src="{B("f1f7c9a4")}" alt="" style="position: absolute; left: 62px; top: -8px; width: 112px; height: 83px"><img src="{B("934697ec")}" alt="" style="position: absolute; left: 40px; top: 74px; width: 160px; height: 141px"></div>'
    f'<div style="position: absolute; left: 860px; top: 30px; transform: rotate(2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7))"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', monospace; font-size: 24px; letter-spacing: 2px; color: #151515; line-height: 1">HIS OLD SELF</div></div></div>'
    f'<div style="position: absolute; left: 1080px; top: 80px; width: 170px; height: 22px; background: #2a2a2a"></div><div style="position: absolute; left: 1080px; top: 80px; width: {{{{gritW}}}}px; height: 22px; background: #9a9a9a; clip-path: {torn(10, 6, 8)}; transition: width .6s"></div>'
    f'<div style="position: absolute; left: 1080px; top: 106px">{stamp("GRIT [{{grit}}]", 15, -1, "#b4b4b4")}</div>'
    # his shown move: your own Dirty card
    '<sc-if value="{{ showDirty }}" hint-placeholder-val="{{ true }}"><div class="hisdirty {{throwCls}}" style="clip-path: ' + torn(8, 3, 61) + '">'
    '<div style="font-family: \'28 Days Later\', monospace; font-size: 12px; color: #1c1c1c; height: 28px">{{dName}}</div>'
    '<img src="{{dArt}}" alt="" style="display: block; width: 100%; height: 76px; object-fit: cover; margin-top: 3px">'
    '<div style="margin-top: 6px; font-family: \'Boston Traffic\', monospace; font-size: 10px; letter-spacing: 1px; color: #2a2a2a">{{dType}}</div>'
    '<div style="margin-top: 4px; font-family: \'Courier Prime\', monospace; font-size: 10px; line-height: 12px; color: #2a2a2a">{{dRule}}</div></div></sc-if>'
    f'<sc-if value="{{{{ showDirty }}}}" hint-placeholder-val="{{{{ true }}}}"><div style="position: absolute; left: 870px; top: 246px; z-index: 4">{stamp("[YOU PLAYED IT AT {{dTime}}]", 13, -2, "#b4b4b4")}</div></sc-if>'
    '</div></sc-if>')
# phase 1 and its two torn halves for the phase change
add('<sc-if value="{{ showDenial }}" hint-placeholder-val="{{ true }}"><div class="half l {{tearCls}}" style="clip-path: polygon(0 0, 52% 0, 49% 8%, 53% 17%, 48% 26%, 52% 35%, 47% 46%, 51% 57%, 48% 66%, 53% 77%, 49% 88%, 52% 100%, 0 100%)">' + denial_scene() + '</div>'
    '<div class="half r {{tearCls}}" style="clip-path: polygon(52% 0, 100% 0, 100% 100%, 52% 100%, 49% 88%, 53% 77%, 48% 66%, 51% 57%, 47% 46%, 52% 35%, 48% 26%, 53% 17%, 49% 8%)">' + denial_scene() + '</div></sc-if>')
# phase 1 hand (Kessler's cards), outside the halves so they can be clicked
CLUES = [('motive', 'WHY I DID IT', 'MOTIVE', B('6c8aef1b')), ('means', 'HOW I DID IT', 'MEANS', B('c2a5b549')), ('opp', 'WHERE I WAS', 'OPPORTUNITY', B('7f90968f'))]
add('<sc-if value="{{ handOn }}" hint-placeholder-val="{{ true }}">'
    + ''.join(f'<button class="mc {{{{c_{k}}}}}" onClick="{{{{play_{k}}}}}" aria-label="Play {n.title()}, a clue memory ({t.lower()})" style="left: {330 + i * 140}px; top: 548px; rotate: {(-6, 0, 6)[i]}deg; --tx: {95 - i * 140 + i * 190}px; --ty: -20px">{card("", n, a, "MEMORY", "Hold. Cancel or tear down one of his " + t.title() + " denials. 15 damage. Burn.", t)}</button>'
              for i, (k, n, t, a) in enumerate(CLUES)) +
    f'<button class="mc" onClick="{{{{nop}}}}" aria-label="Lean in" style="left: 750px; top: 556px; rotate: 9deg"><span class="in np" style="clip-path: {torn(7, 3, 5)}"><span class="nm">LEAN IN</span><span class="ar"><img src="{B("5c1bfa7b")}" alt=""></span><span class="ty">PRESSURE</span><span class="ru">6 damage to Composure.</span></span></button>'
    + strip('END TURN', 'endTurn', 1120, 600, -1) + '</sc-if>')
add('<sc-if value="{{ dmgOn }}" hint-placeholder-val="{{ false }}"><div class="dmg" style="left: {{dmgX}}px; top: {{dmgY}}px">' + paper_tag(stamp('{{dmgT}}', 30, -3, '#8c1c18'), 0, 0, -3) + '</div></sc-if>')
# phase 2 controls
add('<sc-if value="{{ angerCtl }}" hint-placeholder-val="{{ false }}">' + strip('JAB', 'jab', 340, 600, -1) + strip('END TURN', 'hisTurn', 1120, 600, -1) + '</sc-if>')
# phase 3: the Confess card alone, and WALK AWAY
add('<sc-if value="{{ confessOn }}" hint-placeholder-val="{{ false }}"><button class="confess" onClick="{{confess}}" aria-label="Confess: play it">'
    f'<span style="display: block; width: 220px; height: 330px; box-sizing: border-box; padding: 12px; background: #e4e4e4; clip-path: {torn(8, 1.5, 120)}; text-align: left">'
    '<span style="display: block; font-family: \'28 Days Later\', monospace; font-size: 26px; color: #151515">CONFESS</span>'
    f'<span style="display: block; height: 130px; margin-top: 10px; overflow: hidden; position: relative; background: #cfcfcf"><img src="{B("ea56a26e")}" alt="" style="width: 100%; height: 100%; object-fit: cover; filter: brightness(1.15) contrast(.9)">'
    '<span style="position: absolute; left: 14px; top: 34px; right: 14px; font-family: \'Courier Prime\', monospace; font-size: 10px; line-height: 13px; color: #333">Signed, Silas Crane.<br><br>And ________________</span></span>'
    '<span style="display: block; margin-top: 12px; font-family: \'Boston Traffic\', monospace; font-size: 12px; letter-spacing: 1px; color: #2a2a2a">CONFESS</span>'
    '<span style="display: block; margin-top: 6px; font-family: \'Courier Prime\', monospace; font-size: 13px; line-height: 16px; color: #222">Add your name.</span></span></button>'
    + strip('WALK AWAY', 'walk', 900, 560, 1) + '</sc-if>')
add('<sc-if value="{{ endOn }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; left: 0; right: 0; top: 330px; text-align: center; z-index: 9">' + stamp('{{endT}}', 26, -2, '#d8d8d8') + '</div></sc-if>')
add('<div style="position: absolute; left: 30px; top: 694px; font-family: \'Top Secret\', monospace; font-size: 11px; color: #6a6a6a; z-index: 9">[MOCKUP]</div>')
add('<sc-for list="{{ scs }}" as="c" hint-placeholder-count="4"><button class="mk {{c.cls}}" onClick="{{c.go}}" aria-pressed="{{c.on}}" style="left: {{c.x}}px; top: 688px"><span>{{c.t}}</span></button></sc-for>')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0" aria-live="polite">{{say}}</p>')
add('</div>')

DIRTY = [dict(name='LEAN ON HIM', art=B('da9c76e4'), type='STRIKE', rule='10 damage.', time='11:20 P.M.', hit=10),
         dict(name='CHEAP SHOT', art=B('d6835d60'), type='STRIKE', rule='6 damage. Draw 1.', time='1:05 A.M.', hit=6)]
F_JS = r'''
const DIRTY = __DIRTY__;
const DEN = [['ABRAMS HAD IT COMING', 'MOTIVE', 'motive'], ['I WAS NEVER THERE', 'OPPORTUNITY', 'opp']];
const KEYS = ['motive', 'means', 'opp'];
const LAIDX = { motive: 370, means: 560, opp: 750 };
const NAMES = { motive: ['WHY I DID IT', 'MOTIVE'], means: ['HOW I DID IT', 'MEANS'], opp: ['WHERE I WAS', 'OPPORTUNITY'] };
class Component extends DCLogic {
  st() { return this.state || {}; }
  componentDidMount() { if (!this.st().ph) this.go('denial'); }
  componentWillUnmount() { if (this._t) clearTimeout(this._t); }
  later(ms, f) { if (this._t) clearTimeout(this._t); this._t = setTimeout(f, ms); }
  go(ph) {
    if (this._t) clearTimeout(this._t);
    const base = { ph, used: {}, turn: [], comp: 60, grit: 50, den: 0, crack: false, accuse: false, tear: false, dmg: null, dirty: 0, threw: false, end: '' };
    if (ph === 'anger') Object.assign(base, { comp: 0, used: { motive: 1, means: 1, opp: 1 } });
    if (ph === 'confess') Object.assign(base, { comp: 0, grit: 0, used: { motive: 1, means: 1, opp: 1 } });
    this.setState(base);
  }
  hit(t, x, y) { this.setState({ dmg: { t, x, y, k: Math.random() } }); }
  play(k) {
    const s = this.st();
    if (s.ph !== 'denial' || s.used[k] || s.tear) return;
    const used = Object.assign({}, s.used); used[k] = 1;
    const turn = s.turn.concat([k]);
    const shown = DEN[s.den % 2];
    let comp = s.comp, crack = s.crack;
    if (shown[2] === k && !crack) { crack = true; comp = Math.max(0, comp - 15); this.hit('[15]', 600, 380); } else { comp = Math.max(0, comp - 8); this.hit('[8]', 640, 300); }
    this.setState({ used, turn, comp, crack });
    if (turn.length === 3) {
      this.setState({ accuse: true });
      this.later(1300, () => { this.hit('[ACCUSATION] [40]', 470, 300); this.setState({ comp: 0 });
        this.later(1400, () => { this.setState({ tear: true }); this.later(1150, () => this.setState({ ph: 'anger' })); }); });
    }
  }
  renderVals() {
    const s = this.st(), ph = s.ph || 'denial', v = {}, used = s.used || {};
    const nUsed = Object.keys(used).length;
    v.showDenial = ph === 'denial'; v.tearCls = s.tear ? 'go' : '';
    v.showAnger = ph !== 'denial' || !!s.tear; v.angerFade = ph === 'confess' ? 'fade' : '';
    v.handOn = ph === 'denial' && !s.tear;
    v.pCoat = nUsed >= 1; v.pHat = nUsed >= 2; v.pFace = nUsed >= 3;
    v.comp = s.comp == null ? 60 : s.comp; v.compW = Math.round(260 * v.comp / 60);
    const sh = DEN[(s.den || 0) % 2]; v.shownT = sh[0]; v.shownTag = sh[1]; v.shownCls = s.crack ? 'crack' : '';
    v.toldCls = used.opp ? 'crack' : '';
    for (const k of KEYS) { v['c_' + k] = used[k] ? 'gone' : ''; v['play_' + k] = () => this.play(k); }
    v.laid = (s.turn || []).map((k, i) => ({ x: LAIDX[k], r: i * 3 - 3, n: NAMES[k][0], t: NAMES[k][1] }));
    v.accuse = !!s.accuse;
    v.endTurn = () => { const t = this.st(); if (t.tear) return; this.setState({ turn: [], accuse: false, den: (t.den || 0) + 1, crack: false }); };
    v.nop = () => {};
    const d = s.dmg; v.dmgOn = !!d; v.dmgT = d ? d.t : ''; v.dmgX = d ? d.x : 0; v.dmgY = d ? d.y : 0;
    // phase 2
    v.angerCtl = ph === 'anger';
    v.grit = s.grit == null ? 50 : s.grit; v.gritW = Math.round(170 * v.grit / 50);
    const dc = DIRTY[(s.dirty || 0) % DIRTY.length];
    v.showDirty = ph === 'anger'; v.dName = dc.name; v.dArt = dc.art; v.dType = dc.type; v.dRule = dc.rule; v.dTime = dc.time; v.throwCls = s.threw ? 'throw' : '';
    v.jab = () => { const t = this.st(); if (t.ph !== 'anger') return; const g = Math.max(0, t.grit - 20); this.hit('[20]', 900, 260); this.setState({ grit: g });
      if (g === 0) this.later(900, () => this.setState({ ph: 'confess', dmg: null })); };
    v.hisTurn = () => { const t = this.st(); if (t.ph !== 'anger' || t.threw) return; this.setState({ threw: true });
      this.later(600, () => { this.hit('[-' + dc.hit + ' MIN]', 260, 260); this.setState({ threw: false, dirty: (t.dirty || 0) + 1 }); }); };
    // phase 3
    v.confessOn = ph === 'confess' && !s.end;
    v.confess = () => this.setState({ end: '[CONFESSED] [TO THE CONFESSION ENDING]' });
    v.walk = () => this.setState({ end: '[WALKED AWAY] [HALF TRUTH OR SILENT DAWN]' });
    v.endOn = !!s.end; v.endT = s.end || '';
    const SC = [['denial', 'DENIAL'], ['anger', 'ANGER'], ['confess', 'CONFESS']];
    v.scs = SC.map((c, i) => ({ t: c[1], x: 110 + i * 90, on: ph === c[0], cls: ph === c[0] ? 'on' : '', go: () => this.go(c[0]) }));
    v.say = s.end ? s.end : ph === 'denial' ? (s.accuse ? 'Accusation. All three clues tied to him with white string.' : 'His denial: ' + sh[0].toLowerCase() + '.') : ph === 'anger' ? 'He uses your own card: ' + dc.name.toLowerCase() + ', played at ' + dc.time : 'The Confess card. Play it, or walk away.';
    return v;
  }
}
'''.replace('__DIRTY__', json.dumps(DIRTY))
open(os.path.join(OUTDIR, 'Screen-final-fight.dc.html'), 'w').write(page('Screen: the final fight', '\n'.join(H), F_JS, F_CSS))
print('ok')
