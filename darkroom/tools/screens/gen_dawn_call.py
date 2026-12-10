#!/usr/bin/env python3
"""Builds Screen-dawn-and-call.dc.html: 6:00, the film-reel rewind, the loop title card, the voice's 10:00 call
and the hint slip on the map, plus the booth, choice and final calls and a knockout.
Usage: gen_dawn_call.py canvas|repo OUTDIR. Reuses gen_stops.py's helpers and CSS."""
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
REC = B('fa68b6f3')

CSS = CSS0 + '''
.bone{background:#a89e89}
.mk{position:absolute;padding:0;border:0;background:none;cursor:pointer;min-height:30px;z-index:8}
.hurry{position:absolute;inset:0;padding:0;border:0;background:none;cursor:pointer;z-index:1}
.hurry.no{cursor:default}
.ph{position:absolute;inset:0;animation:fadein .35s both}
@keyframes fadein{from{opacity:0}to{opacity:1}}
.frozen img.strip{position:absolute;filter:grayscale(1) brightness(.55) contrast(1.05)}
.clip{position:absolute;left:400px;top:150px;width:420px;filter:drop-shadow(0 12px 14px rgba(0,0,0,0.85));animation:drop .7s cubic-bezier(.2,.8,.3,1.15) both;animation-delay:.7s;z-index:3}
@keyframes drop{0%{transform:translateY(-520px) rotate(14deg);opacity:0}60%{opacity:1}100%{transform:translateY(0) rotate(-4deg);opacity:1}}
.news{background:#8e8e8e;background-image:repeating-linear-gradient(0deg,rgba(40,40,40,.16) 0 2px,transparent 2px 6px);padding:12px 16px 16px}
.reel{position:absolute;left:0;top:250px;height:200px;display:flex;background:#111;padding:28px 0;box-sizing:border-box;
  background-image:repeating-linear-gradient(90deg,#2b2b2b 0 14px,transparent 14px 34px),repeating-linear-gradient(90deg,#2b2b2b 0 14px,transparent 14px 34px);
  background-size:100% 12px,100% 12px;background-position:0 8px,0 180px;background-repeat:repeat-x;filter:drop-shadow(0 10px 14px rgba(0,0,0,0.9))}
.reel.go{animation:wind 3.1s cubic-bezier(.55,0,.95,.6) forwards}
.reel.go.fast{animation-duration:.7s}
@keyframes wind{0%{transform:translateX(var(--from));filter:blur(0)}80%{filter:blur(1.5px)}100%{transform:translateX(var(--to));filter:blur(0)}}
.fr{position:relative;width:180px;height:144px;margin-right:14px;background:#050505;padding:8px;box-sizing:border-box;flex:none}
.fr img{width:164px;height:110px;object-fit:cover;filter:grayscale(1) contrast(1.05) brightness(.9)}
.fr span{position:absolute;left:8px;bottom:4px;font-family:'Top Secret',monospace;font-size:12px;color:#8a8a8a}
.shrink{animation:shrink .5s ease-in both}
@keyframes shrink{to{transform:scale(.14) translate(120px,0);opacity:.2}}
.kept{position:absolute;filter:drop-shadow(0 6px 7px rgba(0,0,0,0.8));animation:fadein .4s both}
.ash{position:absolute;filter:drop-shadow(0 6px 7px rgba(0,0,0,0.8))}
.ash.burn{animation:crumble 1.6s ease-in forwards;animation-delay:1.1s}
@keyframes crumble{0%{filter:grayscale(1) drop-shadow(0 6px 7px rgba(0,0,0,0.8))}40%{filter:grayscale(1) brightness(.5) contrast(1.4) drop-shadow(0 6px 7px rgba(0,0,0,0.8));transform:none}100%{filter:grayscale(1) brightness(.25) blur(2px);transform:translateY(26px) scale(.86) rotate(4deg);opacity:0}}
.flake{position:absolute;width:7px;height:5px;background:#5a5a5a;opacity:0;animation:flake 1.8s ease-in forwards}
@keyframes flake{0%{opacity:0;transform:none}20%{opacity:.9}100%{opacity:0;transform:translate(var(--dx),70px) rotate(160deg)}}
.rec{position:absolute;left:-60px;top:60px;width:360px;height:488px;filter:drop-shadow(0 12px 14px rgba(0,0,0,0.85));z-index:2}
.rec.ring{animation:recin .5s cubic-bezier(.2,.8,.3,1) both,ring .09s linear .5s 8 alternate}
.rec.down{animation:recout .7s ease-in forwards}
@keyframes recin{from{transform:translateX(-380px) rotate(-8deg)}to{transform:none}}
@keyframes ring{from{transform:rotate(-1.2deg)}to{transform:rotate(1.2deg)}}
@keyframes recout{to{transform:translate(-120px,420px) rotate(18deg);opacity:0}}
.voice{position:absolute;left:380px;top:150px;width:800px;font-family:'Courier Prime','Courier New',monospace;font-size:23px;line-height:36px;color:#e8e8e8;white-space:pre-line;z-index:3}
.cur{display:inline-block;width:11px;height:22px;background:#e8e8e8;vertical-align:-3px;margin-left:2px;animation:blink .9s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.slip{position:absolute;left:870px;top:200px;width:330px;padding:12px 14px 12px;background:#191919;font-family:'Courier Prime',monospace;font-size:14px;line-height:19px;color:#e2e2e2;filter:drop-shadow(0 6px 7px rgba(0,0,0,0.8));animation:pin .6s cubic-bezier(.2,.8,.3,1.2) both;z-index:3}
@keyframes pin{from{transform:translateY(-30px) rotate(-8deg);opacity:0}to{transform:rotate(-2deg);opacity:1}}
.pin{position:absolute;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8a8a8a,#3a3a3a);box-shadow:0 2px 2px rgba(0,0,0,.7);z-index:4}
.lid{position:absolute;left:-20px;width:1320px;height:380px;background:#0a0a0a;z-index:6;transition:transform .5s ease-in}
.lid.t{top:-20px;transform:translateY(-400px)}.lid.b{top:360px;transform:translateY(400px)}
.lid.shut{transform:none}
@media (prefers-reduced-motion: reduce){.reel.go{animation-duration:.01s}.rec.ring{animation:none}.ash.burn{animation-duration:.01s}.clip{animation:none;transform:rotate(-4deg)}}
'''

KEEP = {  # per mode: memories, nerve, scenes
    'first': dict(loop=2, mem=1, nerve=4, seen='1 OF 7'),
    'dawn': dict(loop=4, mem=4, nerve=5, seen='3 OF 7'),
}
FRAMES = [('7f90968f', '10 15'), ('1a2125fa', '11 00'), ('fe8b7a2f', '11 40'), ('8bf8cb54', '12 30'), ('9f812ebb', '1 10'),
          ('73db93d6', '1 50'), ('511da539', '2 55'), ('fe8b7a2f', '3 30'), ('7c2459ae', '4 20'), ('a79e106a', '5 15'), (IDS['pl_hill'], '6 00')]
FRAMES = [(B(f), t) for f, t in FRAMES]

H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0">Dawn, the loop reset and the voice’s call</h1>')
add('<button class="hurry {{hurryCls}}" onClick="{{hurry}}" aria-label="{{hurryAria}}"></button>')

# ---- 6:00 on the street (also the knockout's street) ----
add('<sc-if value="{{ phSix }}" hint-placeholder-val="{{ true }}"><div class="ph frozen" style="pointer-events: none">'
    f'<img class="strip" src="{S("sky_5am")}" alt="" style="left: -34px; top: -10px; width: 1340px; height: 250px">'
    f'<img class="strip" src="{{{{placeSrc}}}}" alt="" style="left: -20px; top: 92px; width: 1320px; height: 370px">'
    f'<img class="strip" src="{{{{groundSrc}}}}" alt="" style="left: -25px; top: 438px; width: 1330px; height: 120px; object-fit: cover">'
    '<div aria-hidden="true" style="position: absolute; inset: 0; background: rgba(10,10,10,0.35)"></div>'
    + '<div style="position: absolute; left: 582px; top: 12px; width: 116px; height: 116px; transform: rotate(3deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.75)); z-index: 2">'
    + f'<img src="{B("cdd0cc")}" alt="" style="position: absolute; inset: 0; width: 116px; height: 116px">'
    + f'<img src="{B("fc0ff0")}" alt="" style="position: absolute; left: 54.8px; top: 33.45px; width: 6.5px; height: 34.5px; transform-origin: 3.2px 24.55px; transform: rotate({{{{hd}}}}deg)">'
    + f'<img src="{B("9d7fa2")}" alt="" style="position: absolute; left: 54.95px; top: 23.65px; width: 6px; height: 43.5px; transform-origin: 3px 34.35px; transform: rotate({{{{md}}}}deg)"></div>'
    + paper_tag(stamp('{{clockStamp}}', 18), 580, 136, -2, w=122)
    + '<sc-if value="{{ showClip }}" hint-placeholder-val="{{ true }}"><div class="clip"><div class="news" style="clip-path: ' + torn(9, 2.4, 41) + '">'
    '<div style="font-family: \'28 Days Later\', monospace; font-size: 13px; letter-spacing: 3px; color: #2a2a2a; text-align: center; border-bottom: 2px solid #3a3a3a; padding-bottom: 4px">THE BAY COURIER</div>'
    '<div style="font-family: \'28 Days Later\', monospace; font-size: 34px; line-height: 36px; color: #141414; margin-top: 8px; text-align: center">ABRAMS EXECUTED AT DAWN</div>'
    f'<img src="{B("a79e106a")}" alt="" style="display: block; width: 100%; height: 150px; object-fit: cover; margin-top: 10px; filter: grayscale(1) contrast(1.25) brightness(.85)">'
    '<div style="margin-top: 8px; font-family: \'Courier Prime\', monospace; font-size: 11px; line-height: 13px; color: #2c2c2c; columns: 2; column-gap: 14px">The sentence was carried out at six o’clock this morning.</div>'
    '</div></div></sc-if>'
    '</div></sc-if>')
add('<div class="lid t {{lidCls}}" aria-hidden="true" style="clip-path: ' + torn(24, 1.8, 51) + '"></div><div class="lid b {{lidCls}}" aria-hidden="true" style="clip-path: ' + torn(24, 1.8, 52) + '"></div>')
add('<sc-if value="{{ koStamp }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; left: 470px; top: 320px; z-index: 7; animation: fadein .3s both">' + paper_tag(stamp('[KNOCKED OUT] [+30 MIN]', 24), 0, 0, -3) + '</div></sc-if>')

# ---- the film reel rewind ----
NF = len(FRAMES)
FW = 194
add('<sc-if value="{{ phReel }}" hint-placeholder-val="{{ false }}"><div class="ph" style="pointer-events: none">'
    f'<div class="reel go {{{{reelFast}}}}" style="width: {NF * FW + 80}px; padding-left: 40px; --from: {640 - (NF - 1) * FW - 40 - 90}px; --to: {640 - 40 - 90}px">'
    + ''.join(f'<div class="fr"><img src="{s}" alt=""><span>[{t}]</span></div>' for s, t in FRAMES) +
    '</div>'
    f'<div style="position: absolute; left: 40px; top: 40px">{stamp("[REWIND]", 22, -2, "#a4a4a4")}</div>'
    '</div></sc-if>')

# ---- the loop title card: kept and lost ----
MEMS = lambda n: ''.join(
    f'<div class="bone" style="position: absolute; left: {i * 58}px; top: {(i % 2) * 6}px; width: 54px; height: 78px; rotate: {(-4, 3, -2, 5)[i]}deg; clip-path: {torn(6, 4, 70 + i)}; box-shadow: inset 0 0 0 3px #978d79"><div style="margin: 6px; height: 26px; background: #6f6656"></div></div>'
    for i in range(n))
MEM1, MEM4 = MEMS(1), MEMS(4)
add('<sc-if value="{{ phTitle }}" hint-placeholder-val="{{ false }}"><div class="ph" style="pointer-events: none">'
    f'<div style="position: absolute; left: 50%; top: 70px; transform: translateX(-50%) rotate(-2deg); filter: drop-shadow(0 8px 9px rgba(0,0,0,0.8))"><div class="grey" style="padding: 16px 30px 10px; clip-path: {scrap()}"><div style="font-family: \'Top Secret\', monospace; font-size: 64px; color: #151515; line-height: 1">[LOOP {{{{loop}}}}]</div></div></div>'
    # KEPT
    f'<div style="position: absolute; left: 120px; top: 238px; transform: rotate(-2deg)"><div class="grey" style="padding: 7px 14px 4px; clip-path: {scrap()}"><span style="font-family: \'Boston Traffic\', monospace; font-size: 15px; letter-spacing: 2px; color: #151515">KEPT</span></div></div>'
    '<div class="kept" style="left: 250px; top: 214px; width: 240px; height: 100px">'
    '<div style="position: absolute; left: 0; top: 0; width: 240px; height: 90px"><sc-if value="{{ memOne }}" hint-placeholder-val="{{ false }}">' + MEM1 + '</sc-if><sc-if value="{{ memFour }}" hint-placeholder-val="{{ true }}">' + MEM4 + '</sc-if></div></div>'
    f'<div class="kept" style="left: 250px; top: 316px">{stamp("[{{memCount}}]", 13, -2, "#c9c1b0")}</div>'
    f'<div class="kept" style="left: 520px; top: 196px; animation-delay: .15s"><img src="{B("0f336f81")}" alt="" style="width: 52px; height: 112px; rotate: -6deg"></div>'
    f'<div class="kept" style="left: 520px; top: 316px; animation-delay: .15s">{stamp("[{{nerve}} NERVE]", 13, -2, "#b4b4b4")}</div>'
    f'<div class="kept" style="left: 640px; top: 210px; animation-delay: .3s"><img src="{B("0430bc78")}" alt="" style="width: 150px; height: 92px; object-fit: cover; object-position: 30% 40%; clip-path: {torn(8, 3, 81)}"><span class="pin" style="left: 70px; top: -4px"></span></div>'
    f'<div class="kept" style="left: 640px; top: 316px; animation-delay: .3s">{stamp("[CASE BOARD]", 13, -2, "#b4b4b4")}</div>'
    f'<div class="kept" style="left: 830px; top: 206px; animation-delay: .45s"><img src="{B("9f812ebb")}" alt="" style="width: 132px; height: 98px; clip-path: {torn(8, 2, 82)}; rotate: 3deg"></div>'
    f'<div class="kept" style="left: 830px; top: 316px; animation-delay: .45s">{stamp("[{{seen}} SEEN]", 13, -2, "#c9c1b0")}</div>'
    # LOST
    f'<div style="position: absolute; left: 120px; top: 438px; transform: rotate(1deg)"><div class="grey" style="padding: 7px 14px 4px; clip-path: {scrap()}"><span style="font-family: \'Boston Traffic\', monospace; font-size: 15px; letter-spacing: 2px; color: #151515">LOST</span></div></div>'
    f'<div class="ash burn" style="left: 260px; top: 400px"><img src="{B("17ab6d")}" alt="" style="width: 88px; height: 124px; rotate: -7deg"></div>'
    f'<div class="ash burn" style="left: 400px; top: 430px; animation-delay: 1.3s"><img src="{B("dc0945")}" alt="" style="width: 132px; height: 79px; rotate: 4deg"></div>'
    f'<div class="ash burn" style="left: 580px; top: 410px; animation-delay: 1.5s"><img src="{B("6760d2")}" alt="" style="width: 56px; height: 98px; rotate: -5deg"></div>'
    + ''.join(f'<span class="flake" style="left: {x}px; top: {y}px; --dx: {dx}px; animation-delay: {d}s; clip-path: polygon(0 20%, 60% 0, 100% 50%, 70% 100%, 10% 80%)"></span>'
              for x, y, dx, d in ((290, 470, -20, 1.6), (330, 450, 14, 1.8), (440, 470, -10, 1.9), (480, 460, 22, 2.0), (520, 480, -6, 2.1), (600, 470, 18, 2.1), (610, 500, -16, 2.3), (300, 510, 8, 2.4))) +
    f'<div style="position: absolute; left: 260px; top: 560px">{stamp("[DECK] [CASH] [KEEPSAKES] [HEAT] [WOUNDS]", 13, -1, "#6d6d6d")}</div>'
    '</div></sc-if>')

# ---- the call ----
add('<sc-if value="{{ phCall }}" hint-placeholder-val="{{ false }}"><div class="ph" style="pointer-events: none">'
    f'<img class="rec {{{{recCls}}}}" src="{REC}" alt="His hand holding the telephone receiver">'
    '<div class="voice" aria-hidden="true">{{typed}}<sc-if value="{{ curOn }}" hint-placeholder-val="{{ true }}"><span class="cur"></span></sc-if></div>'
    '<sc-if value="{{ showPlace }}" hint-placeholder-val="{{ false }}">'
    f'<div style="position: absolute; right: 40px; top: 24px; transform: rotate(2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7))"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', monospace; font-size: 26px; letter-spacing: 2px; color: #151515; line-height: 1">PHONE BOOTH</div></div></div></sc-if>'
    + '<div style="position: absolute; left: 1090px; top: 640px">' + paper_tag(stamp('{{callTime}}', 18), 0, 0, -2, w=140) + '</div>'
    '</div></sc-if>')
# choice strips (only after the typing is done)
add('<sc-for list="{{ choices }}" as="ch" hint-placeholder-count="2"><button class="st-b" onClick="{{ch.go}}" style="left: {{ch.x}}px; top: 520px; rotate: {{ch.r}}deg; z-index: 5"><span class="st-in" style="clip-path: ' + scrap() + '">{{ch.t}}</span></button></sc-for>')
add('<sc-if value="{{ afterNote }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; left: 380px; top: 600px; z-index: 5">' + stamp('{{afterText}}', 13, -1, '#7a7a7a') + '</div></sc-if>')

# ---- the map with the hint slip ----
add('<sc-if value="{{ phMap }}" hint-placeholder-val="{{ false }}"><div class="ph" style="pointer-events: none">'
    f'<img src="{B("0430bc78")}" alt="" style="position: absolute; left: 0; top: 0; width: 1280px; height: 720px">'
    + ''.join(f'<div style="position: absolute; left: {x}px; top: {y}px; rotate: {r}deg; filter: drop-shadow(0 6px 7px rgba(0,0,0,0.8))"><div style="background: #9a9a9a; padding: 5px; clip-path: {torn(8, 1.4, 90 + i)}"><img src="{B(p)}" alt="" style="display: block; width: 120px; height: 89px; filter: grayscale(1)"></div><span class="pin" style="left: 62px; top: -2px"></span></div>'
              for i, (p, x, y, r) in enumerate((('1a2125fa', 610, 560, -3), ('8bf8cb54', 250, 520, 2), ('7f90968f', 430, 430, -2), ('fe8b7a2f', 620, 380, 3)))) +
    '<div style="position: absolute; left: 1124px; top: 14px; width: 116px; height: 116px; transform: rotate(4deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.75))">'
    + f'<img src="{B("cdd0cc")}" alt="" style="position: absolute; inset: 0; width: 116px; height: 116px">'
    + f'<img src="{B("fc0ff0")}" alt="" style="position: absolute; left: 54.8px; top: 33.45px; width: 6.5px; height: 34.5px; transform-origin: 3.2px 24.55px; transform: rotate(300deg)">'
    + f'<img src="{B("9d7fa2")}" alt="" style="position: absolute; left: 54.95px; top: 23.65px; width: 6px; height: 43.5px; transform-origin: 3px 34.35px; transform: rotate(0deg)"></div>'
    + paper_tag(stamp('[10:00 P.M.]', 17), 1128, 138, -2, w=122)
    + paper_tag(stamp('[LOOP {{loop}}]', 15), 1150, 172, 3)
    + '<div class="slip" style="clip-path: ' + torn(8, 2, 93) + '">{{hint}}</div><span class="pin" style="left: 1030px; top: 196px"></span>'
    '</div></sc-if>')

add('<div style="position: absolute; left: 30px; top: 694px; font-family: \'Top Secret\', monospace; font-size: 11px; color: #6a6a6a; z-index: 8">[MOCKUP]</div>')
add('<sc-for list="{{ scs }}" as="c" hint-placeholder-count="7"><button class="mk {{c.cls}}" onClick="{{c.go}}" aria-pressed="{{c.on}}" style="left: {{c.x}}px; top: 688px"><span>{{c.t}}</span></button></sc-for>')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0" aria-live="polite">{{say}}</p>')
add('</div>')

MEM = {n: ''.join(
    f'<div class="bone" style="position: absolute; left: {i * 58}px; top: {(i % 2) * 6}px; width: 54px; height: 78px; rotate: {(-4, 3, -2, 5)[i]}deg; clip-path: {torn(6, 4, 70 + i)}; box-shadow: inset 0 0 0 3px #978d79"><div style="margin: 6px; height: 26px; background: #6f6656"></div></div>'
    for i in range(n)) for n in (1, 4)}

JS = r'''
const PLACES = __PLACES__;
const CALLS = {
  first: { loop: 2, time: '[10:00 P.M.]', lines: ["You remember. Good. Most men wouldn't.", "You were late. He wasn't."] },
  dawn: { loop: 4, time: '[10:00 P.M.]', lines: ["Abrams asked for a pencil tonight. They gave him one.", "There's a man up in the Hills who still develops late. Ask him what he pasted."] },
  booth: { time: '[1:20 A.M.]', place: true, lines: ["Moreau drinks at the pub between half past one and three. He drinks faster when he's frightened."], choices: [['LEAVE', 'leave']] },
  choice: { time: '[12:40 A.M.]', place: true, lines: ["Do you want to know where he'll be, Walter, or what he'll say?"], choices: [['WHERE', 'open'], ['WHAT', 'open']] },
  final: { time: '[3:40 A.M.]', place: true, lines: ["He's gone, Walter. Abrams has until six. There's still one thing you could say."], choices: [['HANG UP', 'hang'], ['STAY ON THE LINE', 'stay']] },
};
const PS = 'Be careful what you lean on.';
const SC = [['first', 'FIRST DAWN'], ['dawn', 'LOOP 4 DAWN'], ['booth', 'BOOTH CALL'], ['choice', 'CHOICE CALL'], ['final', 'FINAL CALL'], ['ko', 'KNOCKOUT'], ['ps', 'HIGH GUILT']];
const SEQ = ['six', 'reel', 'title', 'call', 'map'];
const DUR = { six: 2900, reel: 3400, title: 4300 };
class Component extends DCLogic {
  st() { return this.state || {}; }
  componentDidMount() { if (!this.st().mode) this.go('dawn'); }
  componentWillUnmount() { this.clear(); }
  clear() { if (this._t) clearTimeout(this._t); if (this._y) clearTimeout(this._y); this._t = this._y = null; }
  later(ms, f) { if (this._t) clearTimeout(this._t); this._t = setTimeout(f, ms); }
  full(mode, ps) { const c = CALLS[mode]; let l = c.lines.join('\n\n'); if (ps && (mode === 'first' || mode === 'dawn')) l += '\n\n' + PS; return l; }
  go(mode) {
    this.clear();
    const ps = !!this.st().ps;
    if (mode === 'ko') { this.setState({ mode, ph: 'six', ko: 0, lid: false, n: 0, after: '', fast: false, ps }); this.koRun(); return; }
    const ph = (mode === 'first' || mode === 'dawn') ? 'six' : 'call';
    this.setState({ mode, ph, n: 0, after: '', fast: false, rec: 'ring', ko: 0, lid: false, ps });
    this.enter(ph, mode);
  }
  koRun() {
    this.later(1200, () => { this.setState({ lid: true });
      this.later(700, () => { this.setState({ ko: 1 });
        this.later(2200, () => { this.setState({ ko: 2, lid: false }); }); }); });
  }
  enter(ph, mode) {
    mode = mode || this.st().mode;
    this.setState({ ph, fast: false });
    if (DUR[ph]) this.later(DUR[ph], () => this.next());
    if (ph === 'call') { this.setState({ n: 0, rec: 'ring', after: '' }); this.later(1300, () => this.type()); }
  }
  next() {
    const s = this.st(), i = SEQ.indexOf(s.ph);
    if (i >= 0 && i < SEQ.length - 1) this.enter(SEQ[i + 1]);
  }
  type() {
    const s = this.st(), full = this.full(s.mode, s.ps);
    if ((s.n || 0) >= full.length) { this.typedDone(); return; }
    this.setState({ n: (s.n || 0) + 1 });
    const ch = full[s.n || 0];
    this._y = setTimeout(() => this.type(), ch === '\n' ? 260 : ch === '.' || ch === ',' ? 160 : 34);
  }
  typedDone() {
    const s = this.st();
    if (s.mode === 'first' || s.mode === 'dawn') this.later(2600, () => { this.setState({ rec: 'down' }); this.later(700, () => this.enter('map')); });
  }
  hurry() {
    const s = this.st();
    if (s.mode === 'first' || s.mode === 'ko') return;   // the first dawn of a case plays at full length; a knockout is short anyway
    if (s.ph === 'call') {
      const full = this.full(s.mode, s.ps);
      if ((s.n || 0) < full.length) { if (this._y) clearTimeout(this._y); this.setState({ n: full.length }); this.typedDone(); return; }
      if (s.mode === 'dawn') { this.clear(); this.setState({ rec: 'down' }); this.later(500, () => this.enter('map')); }
      return;
    }
    if (s.ph === 'reel' && !s.fast) { this.setState({ fast: true }); this.later(800, () => this.next()); return; }
    if (DUR[s.ph]) { this.clear(); this.next(); }
  }
  renderVals() {
    const s = this.st(), mode = s.mode || 'dawn', ph = s.ph || 'six', v = {};
    const dawnish = mode === 'first' || mode === 'dawn';
    v.phSix = ph === 'six'; v.phReel = ph === 'reel'; v.phTitle = ph === 'title'; v.phCall = ph === 'call'; v.phMap = ph === 'map';
    const ko = mode === 'ko';
    v.placeSrc = ko ? PLACES.alley[0] : PLACES.hill[0]; v.groundSrc = ko ? PLACES.alley[1] : PLACES.hill[1];
    v.showClip = !ko;
    v.koStamp = ko && s.ko === 1;
    v.lidCls = ko && s.lid ? 'shut' : '';
    const mins = ko ? (s.ko === 2 ? 160 : 130) : 360;   // 2:10 -> 2:40 for the knockout; 6:00 at dawn
    v.hd = ((mins / 60) % 12) * 30; v.md = (mins % 60) * 6;
    v.clockStamp = ko ? (s.ko === 2 ? '[2:40 A.M.]' : '[2:10 A.M.]') : '[6:00 A.M.]';
    v.reelFast = s.fast ? 'fast' : '';
    const k = mode === 'first' ? { loop: 2, mem: 1, nerve: 4, seen: '1 OF 7' } : { loop: 4, mem: 4, nerve: 5, seen: '3 OF 7' };
    v.loop = k.loop; v.memOne = k.mem === 1; v.memFour = k.mem === 4; v.memCount = k.mem + (k.mem === 1 ? ' MEMORY' : ' MEMORIES'); v.nerve = k.nerve; v.seen = k.seen;
    const c = CALLS[ko ? 'dawn' : mode], full = this.full(ko ? 'dawn' : mode, s.ps);
    const n = Math.min(s.n || 0, full.length), done = n >= full.length;
    v.typed = full.slice(0, n); v.curOn = !done || !!c.choices;
    v.recCls = s.rec || 'ring';
    v.showPlace = !!c.place; v.callTime = c.time;
    v.hint = c.lines[c.lines.length - 1];
    v.choices = (ph === 'call' && done && c.choices && !s.after) ? c.choices.map((ch, i) => ({ t: ch[0], x: 380 + i * (ch[0].length > 8 ? 190 : 150), r: i ? 1.5 : -1.5,
      go: () => {
        if (ch[1] === 'hang' || ch[1] === 'leave') { this.setState({ rec: 'down', after: ch[1] === 'hang' ? '[HUNG UP] [TO SILENT DAWN]' : '[BACK TO THE MAP]' }); }
        else if (ch[1] === 'stay') { this.setState({ after: '[STILL ON THE LINE] [WHAT FOLLOWS IS OPEN]' }); }
        else this.setState({ rec: 'down', after: '[' + ch[0] + '] [WHAT IT DOES IS OPEN]' });
      } })) : [];
    v.afterNote = !!s.after; v.afterText = s.after || '';
    v.hurry = () => this.hurry();
    const noHurry = mode === 'first' || ko;
    v.hurryCls = noHurry ? 'no' : '';
    v.hurryAria = noHurry ? 'The first dawn of a case plays at full length' : 'Click to hurry';
    v.scs = SC.map((x, i) => {
      const on = x[0] === 'ps' ? !!s.ps : mode === x[0];
      return { t: x[1], x: 110 + i * 112, on, cls: on ? 'on' : '', go: () => { if (x[0] === 'ps') { this.setState({ ps: !s.ps }); if (dawnish) this.go(mode); } else this.go(x[0]); } };
    });
    v.say = ph === 'call' && done ? full : ph === 'six' ? (ko ? 'Knocked out. Thirty minutes lost.' : 'Six o\'clock. Abrams executed at dawn.') : ph === 'reel' ? 'The night winds back.' : ph === 'title' ? 'Loop ' + k.loop + '. Memories, Nerve, the case board and the scenes are kept. The deck, cash and keepsakes are lost.' : ph === 'map' ? 'Ten p.m. The hint is pinned to the map: ' + v.hint : '';
    return v;
  }
}
'''
PLACES = {'hill': [S('pl_hill'), S('gr_hill')], 'alley': [S('pl_alley'), S('gr_alley')]}
JS = JS.replace('__PLACES__', json.dumps(PLACES))

page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Screen: dawn and the voice's call</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Courier+Prime&amp;display=swap" rel="stylesheet">
<style>{CSS}</style>
</helmet>
{chr(10).join(H)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{json.dumps({"$preview": {"width": 1280, "height": 720}})}'>
{JS}
</script>
</body>
</html>
'''
open(os.path.join(OUTDIR, 'Screen-dawn-and-call.dc.html'), 'w').write(page)
print('ok')
