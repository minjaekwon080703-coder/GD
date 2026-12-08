#!/usr/bin/env python3
"""Builds the two backdrop boards of Darkroom: Screen-backdrops-street.dc.html and Screen-backdrops-rooms.dc.html.
Usage: gen_backdrops.py canvas|repo OUTDIR   (canvas: /_blob/<id> urls; repo: ../blobs/<id>.webp)
The strips are printed by print_backdrops.py; ids.json maps each strip to its canvas id."""
import glob, json, os, random, sys

BLOBS = '/home/claude/gd/darkroom/art/blobs'
MODE, OUTDIR = sys.argv[1], sys.argv[2]
IDS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backdrop_ids.json')))
FONTS = {'bt': 'ce5ef62ca2fe6f88d771be8429a4dbf5', 'dl': '51be6e4f21e6ecefb34df48805c5ee32', 'ts': 'b3f69b1ad8b68795d61ed740e48f7965'}


def B(prefix):
    f = glob.glob(os.path.join(BLOBS, prefix + '*'))
    assert len(f) == 1, prefix
    name = os.path.basename(f[0])
    return ('/_blob/' + name.split('.')[0]) if MODE == 'canvas' else ('../blobs/' + name)


def S(key):
    return B(IDS[key])


def FONT(k):
    return ('/_blob/' + FONTS[k]) if MODE == 'canvas' else ('../fonts/' + FONTS[k] + '.ttf')


rnd = random.Random(5)


def scrap():
    return 'polygon(%.1f%% %.1f%%, 50%% %.1f%%, %.1f%% %.1f%%, %.1f%% 50%%, %.1f%% %.1f%%, 50%% %.1f%%, %.1f%% %.1f%%, %.1f%% 50%%)' % (
        rnd.uniform(0, 2), rnd.uniform(0, 6), rnd.uniform(0, 3), rnd.uniform(98, 100), rnd.uniform(0, 6), rnd.uniform(98, 100),
        rnd.uniform(98, 100), rnd.uniform(94, 100), rnd.uniform(97, 100), rnd.uniform(0, 2), rnd.uniform(94, 100), rnd.uniform(0, 2))


def stamp(text, size=16, rot=0, color='#151515'):
    return f'<span style="font-family: \'Top Secret\', \'Courier New\', monospace; font-size: {size}px; line-height: 1; color: {color}; display: inline-block; transform: rotate({rot}deg); opacity: 0.92; white-space: nowrap">{text}</span>'


def paper_tag(inner, x, y, rot=0, w=None, pad='5px 9px 3px'):
    ws = f'width: {w}px; box-sizing: border-box; ' if w else ''
    return (f'<div style="position: absolute; left: {x}px; top: {y}px; transform: rotate({rot}deg); filter: drop-shadow(0 4px 5px rgba(0,0,0,0.65)); z-index: 3">'
            f'<div class="grey" style="{ws}padding: {pad}; clip-path: {scrap()}">{inner}</div></div>')


def chip(label, onclick, cls, x, y, rot=0, aria=None):
    a = f' aria-label="{aria}"' if aria else ''
    return (f'<button class="st-b {{{{{cls}}}}}" onClick="{{{{{onclick}}}}}"{a} style="left: {x}px; top: {y}px; rotate: {rot}deg">'
            f'<span class="st-in" style="clip-path: {scrap()}">{label}</span></button>')


def css():
    tex = B('d65e1671')
    return f'''
@font-face{{font-family:'Boston Traffic';src:url({FONT('bt')}) format('truetype');font-display:swap}}
@font-face{{font-family:'28 Days Later';src:url({FONT('dl')}) format('truetype');font-display:swap}}
@font-face{{font-family:'Top Secret';src:url({FONT('ts')}) format('truetype');font-display:swap}}
body{{margin:0;background:#0e0e0e}}
.grey{{background:#a4a4a4 url({tex}) center/cover}}
.st-b{{position:absolute;padding:0;border:0;background:none;cursor:pointer;min-height:44px;display:flex;align-items:center;transition:translate .15s ease-out;filter:drop-shadow(0 4px 5px rgba(0,0,0,0.7));z-index:4}}
.st-b:hover,.st-b:focus-visible{{translate:0 -3px}}
.st-b:focus-visible{{outline:2px solid #b4b4b4;outline-offset:4px}}
.st-in{{display:block;padding:9px 12px 6px;background:#6a6a6a;font-family:'Boston Traffic','Courier New',monospace;font-size:13px;letter-spacing:1px;color:#141414;white-space:nowrap}}
.st-b.lit .st-in{{background:#b4b4b4 url({tex}) center/cover}}
.st-b.lit{{translate:0 -4px}}
.st-b.off{{opacity:.35;cursor:default}}
.st-b.off:hover{{translate:0 0}}
.lbl{{position:absolute;font-family:'Top Secret','Courier New',monospace;font-size:13px;color:#7a7a7a;z-index:4;white-space:nowrap}}
.strip{{position:absolute;display:block;transition:opacity .35s ease-out}}
.fig{{position:absolute;filter:brightness(.5) contrast(1.15) drop-shadow(0 10px 12px rgba(0,0,0,0.85));transition:opacity .3s}}
.sway{{animation:sway 9s ease-in-out infinite}}
@keyframes sway{{0%,100%{{transform:translate(0,0) rotate(-.4deg)}}50%{{transform:translate(-6px,1px) rotate(-.2deg)}}}}
.drift{{animation:drift 14s ease-in-out infinite}}
@keyframes drift{{0%,100%{{transform:translate(0,0)}}50%{{transform:translate(10px,0)}}}}
.flick{{animation:flick 3.2s ease-in-out infinite}}
@keyframes flick{{0%,100%{{opacity:.85}}40%{{opacity:.7}}60%{{opacity:.92}}}}
@media (prefers-reduced-motion: reduce){{.sway,.drift,.flick{{animation:none !important}}}}
'''


GRAIN = '<svg aria-hidden="true" width="1280" height="720" viewBox="0 0 1280 720" style="position: absolute; left: 0; top: 0; pointer-events: none; opacity: 0.14; mix-blend-mode: overlay; z-index: 5"><filter id="bgrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"></feTurbulence><feColorMatrix type="saturate" values="0"></feColorMatrix></filter><rect width="1280" height="720" filter="url(#bgrain)"></rect></svg>'


def clock(x, y, size=104, rot=4):
    k = size / 116
    return (f'<div aria-hidden="true" style="position: absolute; left: {x}px; top: {y}px; width: {size}px; height: {size}px; transform: rotate({rot}deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.75)); z-index: 3">'
            f'<img src="{B("cdd0cc")}" alt="" style="position: absolute; inset: 0; width: {size}px; height: {size}px">'
            f'<img src="{B("fc0ff0")}" alt="" style="position: absolute; left: {54.8*k:.2f}px; top: {33.45*k:.2f}px; width: {6.5*k:.2f}px; height: {34.5*k:.2f}px; transform-origin: {3.2*k:.2f}px {24.55*k:.2f}px; transform: rotate({{{{hd}}}}deg); transition: transform .55s">'
            f'<img src="{B("9d7fa2")}" alt="" style="position: absolute; left: {54.95*k:.2f}px; top: {23.65*k:.2f}px; width: {6*k:.2f}px; height: {43.5*k:.2f}px; transform-origin: {3*k:.2f}px {34.35*k:.2f}px; transform: rotate({{{{md}}}}deg); transition: transform .55s"></div>')


def page(title, body, props, script):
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
<style>{css()}</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{json.dumps(props)}'>
{script}
</script>
</body>
</html>
'''


FIG = B('1cf8ede9')  # stand-in figure (hat brim, face in shadow) for the readability check

# ===================== STREET =====================
LANES = [('docks', 'DOCKS', 'THE DOCKS AT NIGHT'), ('downtown', 'DOWNTOWN', 'AN ALLEY'), ('hills', 'HILLS', 'THE HILL STREET'), ('market', 'MARKET', 'MARKET STREET')]
NAMED = [('waterfront', 'WATERFRONT', 'THE WATERFRONT', 'COYLE'), ('bar', 'THE BAR', 'THE BAR', 'THE PUB'), ('precinct', 'PRECINCT', 'THE PRECINCT STEPS', 'SHAW'), ('stage', 'JAZZ STAGE', 'THE JAZZ STAGE', 'THE CHOIRBOY')]
PLACE_OF = {'docks': 'docks', 'downtown': 'alley', 'hills': 'hill', 'market': 'market', 'waterfront': 'waterfront', 'bar': 'bar', 'precinct': 'precinct', 'stage': 'stage'}

H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; margin: 0">Backdrops: street fight places</h1>')
# layer 1, the sky by hour (all three stacked, faded in and out)
for hr in ('1am', '3am', '5am'):
    add(f'<img class="strip drift" src="{S("sky_" + hr)}" alt="" aria-hidden="true" style="left: -34px; top: -10px; width: 1340px; height: 250px; opacity: {{{{sky_{hr}}}}}">')
# layer 2, the place
for key, place in PLACE_OF.items():
    add(f'<img class="strip sway" src="{S("pl_" + place)}" alt="" aria-hidden="true" style="left: -20px; top: 92px; width: 1320px; height: 370px; opacity: {{{{pl_{key}}}}}; filter: drop-shadow(0 -6px 10px rgba(0,0,0,0.7))">')
# layer 3, the ground (the waterfront keeps the fight board's dock planks)
for key, place in PLACE_OF.items():
    src = B('55255766') if place == 'waterfront' else S('gr_' + place)
    add(f'<img class="strip" src="{src}" alt="" aria-hidden="true" style="left: -25px; top: 438px; width: 1330px; height: 120px; object-fit: cover; opacity: {{{{pl_{key}}}}}; filter: drop-shadow(0 -6px 8px rgba(0,0,0,0.8))">')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0">{{altText}}</p>')
# stand-ins: Kessler left, the opponent right
add('<sc-if value="{{ figs }}" hint-placeholder-val="{{ true }}">'
    f'<img class="fig" src="{FIG}" alt="" aria-hidden="true" style="left: 200px; top: 196px; width: 222px; height: 360px; object-fit: cover; object-position: 50% 0; z-index: 2">'
    f'<img class="fig" src="{FIG}" alt="" aria-hidden="true" style="left: 850px; top: 186px; width: 236px; height: 372px; object-fit: cover; object-position: 50% 0; transform: scaleX(-1); z-index: 2">'
    '<div aria-hidden="true" style="position: absolute; left: 160px; top: 538px; width: 300px; height: 24px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,0.85), rgba(0,0,0,0)); z-index: 1"></div>'
    '<div aria-hidden="true" style="position: absolute; left: 820px; top: 538px; width: 300px; height: 24px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,0.85), rgba(0,0,0,0)); z-index: 1"></div>'
    '</sc-if>')
add(clock(588, 8))
add(paper_tag('<div style="font-family: \'Top Secret\', \'Courier New\', monospace; font-size: 16px; color: #151515; text-align: center; line-height: 19px">{{time}}</div>', 580, 112, -2, w=120))
# the place's name, top right, and how you got here
add(f'<div style="position: absolute; right: 34px; top: 20px; transform: rotate(2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7)); z-index: 3"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', \'Courier New\', monospace; font-size: 26px; letter-spacing: 2px; color: #151515; line-height: 1">{{{{placeName}}}}</div></div></div>')
add('<div style="position: absolute; right: 40px; top: 72px; z-index: 3">' + stamp('{{howStamp}}', 16, -2, '#a4a4a4') + '</div>')
# controls on the black card below (where the hand fans in the game)
add('<div class="lbl" style="left: 30px; top: 580px">[LANE]</div>')
xs = [100, 200, 316, 410]
for i, (k, lab, _) in enumerate(LANES):
    add(chip(lab, 'go_' + k, 'c_' + k, xs[i], 566, (-1.5, 1, -0.5, 1.5)[i], f'{lab.title()} lane'))
add('<div class="lbl" style="left: 540px; top: 580px">[NAMED]</div>')
xs = [620, 760, 862, 978]
for i, (k, lab, _, who) in enumerate(NAMED):
    add(chip(lab, 'go_' + k, 'c_' + k, xs[i], 566, (1, -1.5, 0.5, -1)[i], f'{lab.title()}, the fight with {who.title()}'))
add('<div class="lbl" style="left: 30px; top: 652px">[HOUR]</div>')
for i, (k, lab) in enumerate((('1am', '1 AM'), ('3am', '3 AM'), ('5am', '5 AM'))):
    add(chip(lab, 'h_' + k, 'hc_' + k, 100 + i * 78, 638, (-1, 1, -0.5)[i]))
add('<div class="lbl" style="left: 360px; top: 652px">[FIGHT]</div>')
for i, (k, lab) in enumerate((('lane', 'LANE FIGHT'), ('choke', 'CHOKEPOINT'), ('ambush', 'AMBUSH'))):
    add(chip(lab, 'k_' + k, 'kc_' + k, (440, 568, 700)[i], 638, (1, -1, 1.5)[i]))
add(chip('FIGURES', 'toggleFigs', 'figCls', 1150, 638, -1, 'Show or hide the stand-in figures'))
add(GRAIN)
add('</div>')

STREET_JS = '''class Component extends DCLogic {
  state = { place: 'docks', hour: '3am', kind: 'lane', figs: true };
  renderVals() {
    const s = this.state;
    const LANES = @LANES@, NAMED = @NAMED@;
    const v = { figs: s.figs, figCls: s.figs ? 'lit' : '' };
    const named = NAMED.some(n => n[0] === s.place);
    for (const k of ['docks','downtown','hills','market','waterfront','bar','precinct','stage']) {
      v['pl_' + k] = s.place === k ? 1 : 0;
      const off = s.kind !== 'lane' && NAMED.some(n => n[0] === k);
      v['c_' + k] = s.place === k ? 'lit' : (off ? 'off' : '');
      v['go_' + k] = () => { if (off) return; this.setState({ place: k }); };
    }
    for (const h of ['1am','3am','5am']) {
      v['sky_' + h] = s.hour === h ? 1 : 0;
      v['hc_' + h] = s.hour === h ? 'lit' : '';
      v['h_' + h] = () => this.setState({ hour: h });
    }
    for (const k of ['lane','choke','ambush']) {
      v['kc_' + k] = s.kind === k ? 'lit' : '';
      v['k_' + k] = () => this.setState({ kind: k, place: (k !== 'lane' && named) ? 'docks' : s.place });
    }
    v.toggleFigs = () => this.setState({ figs: !s.figs });
    const lane = LANES.find(l => l[0] === s.place), nm = NAMED.find(n => n[0] === s.place);
    v.placeName = lane ? lane[2] : nm[2];
    const lw = lane ? lane[1] : '';
    v.howStamp = nm ? '[' + nm[3] + ']' : (s.kind === 'lane' ? '[' + lw + ' LANE]' : s.kind === 'choke' ? '[CHOKEPOINT] [CAME BY ' + lw + ']' : '[AMBUSH] [CAME BY ' + lw + ']');
    const T = { '1am': [1, 12], '3am': [3, 2], '5am': [5, 18] }[s.hour];
    v.time = '[' + T[0] + ':' + String(T[1]).padStart(2, '0') + ' A.M.]';
    v.hd = (T[0] % 12) * 30 + T[1] * 0.5; v.md = T[1] * 6;
    v.altText = 'Street fight backdrop: ' + v.placeName.toLowerCase() + ', ' + s.hour.replace('am', ' a.m.') + ' sky, three torn photo strips (sky, place, ground)' + (s.figs ? ', with two stand-in figures.' : '.');
    return v;
  }
}'''.replace('@LANES@', json.dumps(LANES)).replace('@NAMED@', json.dumps(NAMED))

open(os.path.join(OUTDIR, 'Screen-backdrops-street.dc.html'), 'w').write(
    page('Backdrops: street', '\n'.join(H), {'$preview': {'width': 1280, 'height': 720}}, STREET_JS))

# ===================== ROOMS =====================
ROOMS = [('studio', 'PHOTO STUDIO', 'THE PHOTO STUDIO', 'MOREAU'), ('hotelbar', 'HOTEL BAR', 'THE HOTEL BAR', ''), ('courier', 'THE COURIER', 'THE COURIER BUILDING', ''),
         ('jazz', 'JAZZ CLUB', 'THE JAZZ CLUB', ''), ('chapel', 'CHAPEL', 'THE CHAPEL', ''), ('pub', 'PUB', 'THE PUB', '')]
H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; margin: 0">Backdrops: interrogation rooms and bars</h1>')
for k, *_ in ROOMS:
    add(f'<img class="strip sway" src="{S("wall_" + k)}" alt="" aria-hidden="true" style="left: -20px; top: -14px; width: 1320px; height: 440px; opacity: {{{{w_{k}}}}}">')
# the safelight's red tissue glow, only in the photo studio
add('<sc-if value="{{ isStudio }}" hint-placeholder-val="{{ true }}">'
    '<div aria-hidden="true" class="flick" style="position: absolute; left: 40px; top: 60px; width: 420px; height: 330px; background: radial-gradient(closest-side, rgba(140,28,24,0.55), rgba(140,28,24,0)); mix-blend-mode: screen; clip-path: polygon(4% 10%, 30% 0, 62% 6%, 96% 2%, 100% 40%, 92% 78%, 96% 100%, 54% 94%, 22% 100%, 0 70%); z-index: 1"></div>'
    '<div aria-hidden="true" class="flick" style="position: absolute; left: 120px; top: 120px; width: 220px; height: 180px; background: radial-gradient(closest-side, rgba(160,34,28,0.45), rgba(160,34,28,0)); mix-blend-mode: screen; clip-path: polygon(10% 0, 90% 12%, 100% 70%, 70% 100%, 6% 88%, 0 30%); z-index: 1"></div>'
    '</sc-if>')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0">{{altText}}</p>')
add(clock(842, 34, 96, 3))
add(paper_tag('<div style="font-family: \'Top Secret\', \'Courier New\', monospace; font-size: 15px; color: #151515; text-align: center; line-height: 18px">[2:47 A.M.]</div>', 834, 132, -2, w=112))
# the suspect stand-in, waist up behind the table, under a low lamp
add('<sc-if value="{{ figs }}" hint-placeholder-val="{{ true }}">'
    f'<img class="fig" src="{FIG}" alt="" aria-hidden="true" style="left: 498px; top: 150px; width: 284px; height: 340px; object-fit: cover; object-position: 50% 0; z-index: 2">'
    '</sc-if>')
add('<div aria-hidden="true" style="position: absolute; left: 380px; top: 280px; width: 520px; height: 260px; background: radial-gradient(ellipse 50% 46% at 50% 86%, rgba(150,150,150,0.18), rgba(150,150,150,0) 70%); z-index: 2"></div>')
# the table edge across the foot (stand-in: the fight board's plank strip, darkened)
add(f'<img class="strip" src="{B("55255766")}" alt="" aria-hidden="true" style="left: -30px; top: 452px; width: 1340px; height: 112px; object-fit: cover; filter: brightness(.75) drop-shadow(0 -8px 10px rgba(0,0,0,0.85)); z-index: 3">')
add(f'<div style="position: absolute; left: 30px; top: 24px; transform: rotate(-2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7)); z-index: 3"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', \'Courier New\', monospace; font-size: 26px; letter-spacing: 2px; color: #151515; line-height: 1">{{{{roomName}}}}</div></div></div>')
add('<sc-if value="{{ reuse }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; left: 40px; top: 76px; z-index: 3">' + stamp('[SAME PHOTO AS THE STOP] [NEW VIEW]', 14, -1, '#a4a4a4') + '</div></sc-if>')
add('<div class="lbl" style="left: 30px; top: 604px">[ROOM]</div>')
xs = [100, 254, 380, 516, 640, 742]
for i, (k, lab, *_r) in enumerate(ROOMS):
    add(chip(lab, 'go_' + k, 'c_' + k, xs[i], 590, (-1.5, 1, -0.5, 1.5, -1, 1)[i]))
add(chip('FIGURES', 'toggleFigs', 'figCls', 1150, 590, -1, 'Show or hide the stand-in suspect'))
add(GRAIN)
add('</div>')

ROOMS_JS = '''class Component extends DCLogic {
  state = { room: 'studio', figs: true };
  renderVals() {
    const s = this.state, ROOMS = @ROOMS@;
    const v = { figs: s.figs, figCls: s.figs ? 'lit' : '', isStudio: s.room === 'studio', reuse: s.room === 'chapel' || s.room === 'pub', hd: 83.5, md: 282 };
    for (const r of ROOMS) {
      const k = r[0];
      v['w_' + k] = s.room === k ? 1 : 0;
      v['c_' + k] = s.room === k ? 'lit' : '';
      v['go_' + k] = () => this.setState({ room: k });
    }
    v.toggleFigs = () => this.setState({ figs: !s.figs });
    const r = ROOMS.find(x => x[0] === s.room);
    v.roomName = r[2];
    v.altText = 'Interrogation backdrop: ' + r[2].toLowerCase() + ', one torn back-wall strip behind the table' + (s.figs ? ', with a stand-in suspect.' : '.');
    return v;
  }
}'''.replace('@ROOMS@', json.dumps(ROOMS))

open(os.path.join(OUTDIR, 'Screen-backdrops-rooms.dc.html'), 'w').write(
    page('Backdrops: rooms', '\n'.join(H), {'$preview': {'width': 1280, 'height': 720}}, ROOMS_JS))
print('ok')
