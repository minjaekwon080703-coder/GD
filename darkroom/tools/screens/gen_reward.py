#!/usr/bin/env python3
"""Builds Screen-reward.dc.html: the reward screen after a fight or an interrogation (on the ground where you won).
Usage: gen_reward.py canvas|repo OUT. Reuses the card markup, card data and CSS of gen_stops.py."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
MODE, OUT = sys.argv[1], sys.argv[2]
src = open(os.path.join(HERE, 'gen_stops.py')).read()
cut = src.index("add('<div style=\"position: relative; width: 1280px")
sys.argv = ['gen_stops.py', MODE, '/dev/null']
g = {'__name__': 'stops_lib', '__file__': os.path.join(HERE, 'gen_stops.py')}
exec(compile(src[:cut], 'gen_stops.py', 'exec'), g)
B, FONT, CARDS, seg, full_card, stamp, paper_tag, img, torn, scrap = (g[k] for k in ('B', 'FONT', 'CARDS', 'seg', 'full_card', 'stamp', 'paper_tag', 'img', 'torn', 'scrap'))
CSS = g['CSS']
JS_CARDVIEW = src[src.index('function cardView'):src.index('class Component extends DCLogic')]
IDS = json.load(open(os.path.join(HERE, 'backdrop_ids.json')))
S = lambda k: B(IDS[k])

CARDS['round'] = dict(name='ROUND AND ROUND', paper='sv', side='bo', type='ECHO', cost=2, kw='BURN', segs=seg('Every card you play this turn echoes next turn.'), art=B('ea6a4dc1'), key='round')
DATA = dict(cards=CARDS, edges=g['DATA']['edges'])

CSS += '''
.pp-sv{background:linear-gradient(135deg,#6e6e6e,#a3a3a3 28%,#7a7a7a 52%,#9c9c9c 76%,#5d5d5d);box-shadow:inset 0 0 0 7px #8c8c8c,inset 0 0 0 9px #575757}
.pp-sv .fc-win{box-shadow:0 0 0 2px #b0b0b0}
.rc{position:absolute;padding:0;border:0;background:none;cursor:pointer;width:168px;height:252px;transition:translate .2s ease-out,scale .2s,opacity .5s;filter:drop-shadow(0 12px 14px rgba(0,0,0,0.85))}
.rc:hover,.rc:focus-visible{translate:0 -10px}
.rc:focus-visible{outline:2px solid #b4b4b4;outline-offset:4px}
.rc.sel{translate:0 -22px;scale:1.07}
.rc.dim{opacity:.45}
.rc.gone{opacity:0;pointer-events:none;translate:360px 320px;scale:.3;transition:translate .7s cubic-bezier(.5,0,.7,.4),scale .7s,opacity .7s}
.deal{animation:deal .45s cubic-bezier(.2,.7,.3,1) both}
@keyframes deal{0%{opacity:0;transform:translate(0,120px) rotate(-8deg)}100%{opacity:1;transform:none}}
.loot{transition:transform .8s cubic-bezier(.5,0,.6,.4),opacity .8s}
.fly{transform:translate(var(--tx),var(--ty)) scale(.35);opacity:0}
.kp{position:absolute;padding:0;border:0;background:none;cursor:pointer;width:56px;height:96px;z-index:4}
.kp img{position:absolute;left:4px;top:30px;width:48px;height:56px;object-fit:contain;filter:drop-shadow(0 4px 4px rgba(0,0,0,0.8))}
.kp .str{position:absolute;left:27px;top:0;width:1.5px;height:32px;background:#6d6d6d}
.kp.can:hover img,.kp.can:focus-visible img{translate:0 3px}
.kp:focus-visible{outline:2px solid #b4b4b4;outline-offset:2px}
.kp.cut{animation:cutfall .9s cubic-bezier(.5,0,.8,.4) forwards;pointer-events:none}
@keyframes cutfall{0%{transform:none;opacity:1}100%{transform:translate(20px,420px) rotate(70deg);opacity:0}}
.kp.cut .str{display:none}
.slump{position:absolute;filter:brightness(.45) contrast(1.15) drop-shadow(0 8px 10px rgba(0,0,0,0.85))}
.bone{background:#a89e89}
.strip{position:absolute;display:block}
@media (prefers-reduced-motion: reduce){.deal,.kp.cut{animation:none !important}.loot,.rc{transition:none !important}}
'''
FIG = B('1cf8ede9')
H = []
add = H.append
add('<div style="position: relative; width: 1280px; height: 720px; overflow: hidden; background: #0e0e0e; font-family: \'Courier Prime\', \'Courier New\', monospace; color: #9d9d9d">')
add('<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; margin: 0">Reward screen</h1>')
add('<p style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0" aria-live="polite">{{say}}</p>')

# ---- backdrops: the street (alley), the studio, the waterfront
add('<sc-if value="{{ isStreet }}" hint-placeholder-val="{{ true }}">'
    f'<img class="strip" src="{S("sky_3am")}" alt="" aria-hidden="true" style="left: -34px; top: -10px; width: 1340px; height: 250px">'
    f'<img class="strip" src="{{{{placeSrc}}}}" alt="" aria-hidden="true" style="left: -20px; top: 92px; width: 1320px; height: 370px">'
    f'<img class="strip" src="{{{{groundSrc}}}}" alt="" aria-hidden="true" style="left: -25px; top: 438px; width: 1330px; height: 120px; object-fit: cover">'
    '</sc-if>')
add('<sc-if value="{{ isRoom }}" hint-placeholder-val="{{ false }}">'
    f'<img class="strip" src="{S("wall_studio")}" alt="" aria-hidden="true" style="left: -20px; top: -14px; width: 1320px; height: 440px">'
    '<div aria-hidden="true" style="position: absolute; left: 40px; top: 60px; width: 420px; height: 330px; background: radial-gradient(closest-side, rgba(140,28,24,0.5), rgba(140,28,24,0)); mix-blend-mode: screen; clip-path: polygon(4% 10%, 30% 0, 62% 6%, 96% 2%, 100% 40%, 92% 78%, 96% 100%, 54% 94%, 22% 100%, 0 70%)"></div>'
    '</sc-if>')
# ---- the opponent, slumped (stand-in figure)
add('<sc-if value="{{ slumpStreet }}" hint-placeholder-val="{{ true }}">'
    f'<img class="slump" src="{FIG}" alt="" aria-hidden="true" style="left: 930px; top: 300px; width: 170px; height: 276px; transform: rotate(78deg); transform-origin: 50% 80%">'
    '</sc-if>')
add('<sc-if value="{{ standStreet }}" hint-placeholder-val="{{ false }}">'
    f'<img class="slump" src="{FIG}" alt="" aria-hidden="true" style="left: 900px; top: 190px; width: 230px; height: 370px; object-fit: cover; object-position: 50% 0; transform: scaleX(-1); filter: brightness(.55) contrast(1.15) drop-shadow(0 10px 12px rgba(0,0,0,0.85))">'
    '</sc-if>')
add('<sc-if value="{{ slumpRoom }}" hint-placeholder-val="{{ false }}">'
    f'<img class="slump" src="{FIG}" alt="" aria-hidden="true" style="left: 520px; top: 214px; width: 250px; height: 290px; object-fit: cover; object-position: 50% 0; transform: rotate(12deg) translateY(30px); transform-origin: 50% 100%">'
    '</sc-if>')
add('<sc-if value="{{ isRoom }}" hint-placeholder-val="{{ false }}">'
    f'<img class="strip" src="{B("55255766")}" alt="" aria-hidden="true" style="left: -30px; top: 452px; width: 1340px; height: 112px; object-fit: cover; filter: brightness(.75) drop-shadow(0 -8px 10px rgba(0,0,0,0.85))">'
    '</sc-if>')
# ---- clock, top centre
add('<div aria-hidden="true" style="position: absolute; left: 588px; top: 8px; width: 104px; height: 104px; transform: rotate(4deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.75))">'
    f'<img src="{B("cdd0cc")}" alt="" style="position: absolute; inset: 0; width: 104px; height: 104px">'
    f'<img src="{B("fc0ff0")}" alt="" style="position: absolute; left: 49.13px; top: 29.99px; width: 5.83px; height: 30.93px; transform-origin: 2.87px 22.01px; transform: rotate({{{{hd}}}}deg)">'
    f'<img src="{B("9d7fa2")}" alt="" style="position: absolute; left: 49.27px; top: 21.2px; width: 5.38px; height: 39px; transform-origin: 2.69px 30.79px; transform: rotate({{{{md}}}}deg)"></div>')
add(paper_tag('<div style="font-family: \'Top Secret\', \'Courier New\', monospace; font-size: 16px; color: #151515; text-align: center; line-height: 19px">{{time}}</div>', 580, 112, -2, w=120))
# ---- the place and the result, top right
add(f'<div style="position: absolute; right: 34px; top: 20px; transform: rotate(2deg); filter: drop-shadow(0 5px 6px rgba(0,0,0,0.7)); z-index: 3"><div class="grey" style="padding: 9px 16px 5px; clip-path: {scrap()}"><div style="font-family: \'28 Days Later\', \'Courier New\', monospace; font-size: 26px; letter-spacing: 2px; color: #151515; line-height: 1">{{{{placeName}}}}</div></div></div>')
add('<div style="position: absolute; right: 40px; top: 72px; z-index: 3">' + stamp('{{resultStamp}}', 18, -2, '{{resultColor}}') + '</div>')
# ---- keepsake thread, top left
add('<div aria-hidden="true" style="position: absolute; left: 14px; top: 6px; width: {{threadW}}px; height: 2px; background: #6d6d6d; transform: rotate(-1deg)"></div>')
add('<sc-for list="{{ kps }}" as="k" hint-placeholder-count="4"><button class="kp {{k.cls}}" onClick="{{k.cutIt}}" aria-label="{{k.aria}}" style="left: {{k.x}}px; top: 6px"><span class="str"></span><img src="{{k.src}}" alt=""></button></sc-for>')
add('<sc-if value="{{ mustCut }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; left: 24px; top: 108px; z-index: 4">' + stamp('[THREAD FULL] [CUT ONE LOOSE]', 14, -1, '#a4a4a4') + '</div></sc-if>')
# ---- the cards
add('<sc-for list="{{ offer }}" as="o" hint-placeholder-count="3"><button class="rc deal {{o.cls}}" onClick="{{o.pick}}" aria-label="{{o.aria}}" aria-pressed="{{o.on}}" style="left: {{o.x}}px; top: 150px; rotate: {{o.r}}deg; animation-delay: {{o.d}}s">' + full_card('o.card') + '</button></sc-for>')
add('<sc-if value="{{ showTake }}" hint-placeholder-val="{{ false }}"><button class="st-b take-stamp" onClick="{{take}}" style="left: {{takeX}}px; top: 62px"><span class="st-in" style="clip-path: ' + scrap() + '">TAKE IT</span></button></sc-if>')
add('<sc-if value="{{ mustTake }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; left: 516px; top: 426px; z-index: 3">' + stamp('[PICK ONE] [NO SKIPPING]', 14, 0, '#8a8a8a') + '</div></sc-if>')
# ---- clue and memories, pinned beside the cards (interrogation)
add('<sc-if value="{{ hasClue }}" hint-placeholder-val="{{ false }}"><div class="loot {{clueFly}}" style="position: absolute; left: 90px; top: 162px; --tx: -60px; --ty: -170px; transform: rotate(-4deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.8))">'
    '<div aria-hidden="true" style="position: absolute; left: 66px; top: -6px; width: 12px; height: 12px; border-radius: 50%; background: #5c5c5c; box-shadow: 0 2px 2px rgba(0,0,0,0.7)"></div>'
    f'<div class="grey" style="padding: 10px 14px 8px; clip-path: {scrap()}"><div style="font-family: \'Boston Traffic\', monospace; font-size: 12px; letter-spacing: 1px; color: #1b1b1b">CLUE</div>'
    '<div style="margin-top: 4px; font-family: \'Top Secret\', monospace; font-size: 18px; color: #efefef; background: #1c1c1c; padding: 3px 6px">[MEANS]</div>'
    '<div style="margin-top: 5px; font-family: \'Courier Prime\', monospace; font-size: 11px; line-height: 13px; color: #1b1b1b; width: 130px">Moreau had the fixer and the negatives that night.</div></div></div></sc-if>')
add('<sc-if value="{{ hasMemory }}" hint-placeholder-val="{{ false }}"><div class="loot {{clueFly}}" style="position: absolute; left: 110px; top: 312px; --tx: -80px; --ty: -320px; transform: rotate(5deg); filter: drop-shadow(0 6px 7px rgba(0,0,0,0.8))">'
    f'<div class="bone" style="width: 112px; height: 160px; box-sizing: border-box; padding: 6px; clip-path: {torn(8, 3, 41)}"><div style="font-family: \'Top Secret\', monospace; font-size: 12px; color: #2a251c">[0]</div>'
    '<div style="margin-top: 2px; font-family: \'28 Days Later\', monospace; font-size: 11px; color: #2a251c; line-height: 12px">SMALL LIE</div>'
    f'<div style="position: relative; margin-top: 4px; height: 52px; overflow: hidden"><img src="{B("c2a5b549")}" alt="" style="width: 100%; height: 100%; object-fit: cover; filter: sepia(.5) brightness(.9) contrast(.9)"><span style="position: absolute; right: 2px; top: 2px; font-family: \'Top Secret\', monospace; font-size: 9px; color: #efefef; background: rgba(10,10,10,.55); padding: 1px 3px">[MEANS]</span></div>'
    '<div style="margin-top: 3px; font-family: \'Boston Traffic\', monospace; font-size: 8px; letter-spacing: 1px; color: #2a251c">MEMORY  <span style="font-family: \'Top Secret\', monospace">[LOOP 1]</span></div>'
    '<div style="margin-top: 2px; font-family: \'Courier Prime\', monospace; font-size: 8px; line-height: 9px; color: #2a251c">Cancel or tear down Small lie. 12 damage. Burn.</div></div>'
    '<div style="position: absolute; left: 6px; top: 166px">' + stamp('[NEW MEMORY]', 12, -3, '#a89e89') + '</div></div></sc-if>')
# ---- the loot on the ground
add('<sc-if value="{{ hasCash }}" hint-placeholder-val="{{ true }}"><div class="loot {{cashFly}}" style="position: absolute; left: {{cashX}}px; top: {{cashY}}px; --tx: 560px; --ty: -420px; transform: rotate(-6deg)">'
    + img(B('dc0945'), 0, 0, 96, 57, 0, alt='Cash from his pockets', extra='filter: drop-shadow(0 5px 5px rgba(0,0,0,0.75))')
    + '<div aria-hidden="true" style="position: absolute; left: 40px; top: -4px; width: 15px; height: 66px; background: #4c4c4c; transform: rotate(3deg)"></div>'
    + paper_tag(stamp('{{cashTag}}', 15), 62, 40, 6) + '</div></sc-if>')
add('<sc-if value="{{ hasDrop }}" hint-placeholder-val="{{ false }}"><div class="loot {{dropFly}}" style="position: absolute; left: 1010px; top: 404px; --tx: -780px; --ty: -380px">'
    + img(B('381b9c3d'), 0, 0, 62, 102, -14, alt='Coyle’s cargo hook, a keepsake he dropped', extra='filter: drop-shadow(0 6px 6px rgba(0,0,0,0.8))')
    + paper_tag('<span style="font-family: \'Boston Traffic\', monospace; font-size: 11px; letter-spacing: 1px; color: #1b1b1b">CARGO HOOK</span>', 40, 92, 4) + '</div></sc-if>')
add('<sc-if value="{{ hasHeat }}" hint-placeholder-val="{{ true }}"><div style="position: absolute; left: {{heatX}}px; top: {{heatY}}px">' + stamp('{{heatStamp}}', 18, -3, '#a4a4a4') + '</div></sc-if>')
# ---- deck envelope, bottom right; cash tag, top
add(f'<div class="{{{{envCls}}}}" style="position: absolute; left: 1146px; top: 560px; transform: rotate(5deg); filter: drop-shadow(0 6px 6px rgba(0,0,0,0.8))">{img(B("17ab6d"), 0, 0, 74, 104, 0, alt="The deck, in its string-tie envelope")}<div style="position: absolute; left: 16px; top: 46px">{stamp("[{{deckCount}}]", 20, -6)}</div></div>')
add(paper_tag('<span style="font-family: \'Boston Traffic\', monospace; font-size: 11px; letter-spacing: 1px; color: #1b1b1b">CASH</span> ' + stamp('[${{cash}}]', 15), 720, 30, 3))
# ---- continue
add('<sc-if value="{{ showCont }}" hint-placeholder-val="{{ true }}"><button class="st-b {{contCls}}" onClick="{{cont}}" aria-label="{{contAria}}" style="left: 586px; top: 600px"><span class="st-in" style="clip-path: ' + scrap() + '">CONTINUE</span></button></sc-if>')
add('<sc-if value="{{ done }}" hint-placeholder-val="{{ false }}"><div style="position: absolute; left: 560px; top: 660px">' + stamp('[BACK TO THE MAP]', 16, -2, '#a4a4a4') + '</div></sc-if>')
# ---- mockup controls (which fight just ended)
add('<div class="lbl" style="position: absolute; left: 24px; top: 690px; font-family: \'Top Secret\', monospace; font-size: 11px; color: #6a6a6a">[MOCKUP]</div>')
add('<sc-for list="{{ scs }}" as="c" hint-placeholder-count="6"><button class="mk {{c.cls}}" onClick="{{c.go}}" aria-pressed="{{c.on}}" style="left: {{c.x}}px; top: 684px"><span>{{c.t}}</span></button></sc-for>')
add('</div>')

JS = r'''
const D = __DATA__;
''' + JS_CARDVIEW + r'''
const KEEP = __KEEP__;
const SC = {
  street: { t: 'STREET FIGHT', kind: 'street', place: 'AN ALLEY', placeSrc: '__PL_ALLEY__', groundSrc: '__GR_ALLEY__', result: '[WON] [14 MIN]', cash: 4, heat: '[+1 HEAT]', offer: ['uppercut', 'guard', 'hook'], time: [2, 14] },
  interrog: { t: 'INTERROGATION', kind: 'room', place: 'THE PHOTO STUDIO', result: '[BROKE] [22 MIN]', clue: true, memory: true, offer: ['hotel', 'lettalk', 'cross'], time: [12, 41] },
  boss: { t: 'MINI BOSS', kind: 'street', place: 'THE WATERFRONT', placeSrc: '__PL_WATER__', groundSrc: '__GR_WATER__', result: '[WON] [31 MIN]', cash: 15, drop: true, full: true, offer: ['rhythm', 'scar', 'round'], time: [2, 58] },
  ko: { t: 'KNOCKOUT', kind: 'street', place: 'AN ALLEY', placeSrc: '__PL_ALLEY__', groundSrc: '__GR_ALLEY__', result: '[KNOCKED OUT] [+30 MIN]', none: true, stand: true, time: [3, 40] },
  ran: { t: 'HE RAN', kind: 'street', place: 'AN ALLEY', placeSrc: '__PL_ALLEY__', groundSrc: '__GR_ALLEY__', result: '[HE RAN] [-$5]', none: true, empty: true, lost: 5, time: [1, 26] },
  failed: { t: 'FAILED', kind: 'room', place: 'THE PHOTO STUDIO', result: '[HE WALKED] [+3 HEAT] [WARNED]', none: true, empty: true, heat3: true, time: [12, 58] },
};
const ORDER = ['street', 'interrog', 'boss', 'ko', 'ran', 'failed'];
class Component extends DCLogic {
  st() { return this.state || {}; }
  go(k) { this.setState({ sc: k, sel: null, taken: false, cut: {}, cont: false, done: false, n: (this.st().n || 0) + 1 }); }
  componentDidMount() { if (!this.st().sc) this.go('street'); }
  componentWillUnmount() { if (this._t) clearTimeout(this._t); }
  later(ms, f) { if (this._t) clearTimeout(this._t); this._t = setTimeout(f, ms); }
  renderVals() {
    const s = this.st(), k = s.sc || 'street', c = SC[k], cut = s.cut || {};
    const v = {};
    v.isStreet = c.kind === 'street'; v.isRoom = c.kind === 'room';
    v.placeSrc = c.placeSrc || ''; v.groundSrc = c.groundSrc || '';
    v.slumpStreet = v.isStreet && !c.none; v.standStreet = !!c.stand; v.slumpRoom = v.isRoom && !c.none;
    v.placeName = c.place; v.resultStamp = c.result; v.resultColor = c.none ? '#a4a4a4' : '#b4b4b4';
    v.time = '[' + c.time[0] + ':' + String(c.time[1]).padStart(2, '0') + ' A.M.]'.replace(' A.M.', c.time[0] >= 10 && c.time[0] < 12 ? ' P.M.' : ' A.M.');
    v.hd = (c.time[0] % 12) * 30 + c.time[1] * 0.5; v.md = c.time[1] * 6;
    const offer = c.none ? [] : c.offer;
    const sel = s.sel;
    v.offer = offer.map((key, i) => ({
      x: 340 + i * 216, r: [-3, 1, 3][i], d: (0.08 + i * 0.12).toFixed(2), card: cardView(key, false), on: sel === i,
      cls: s.taken ? (sel === i ? 'gone' : 'dim') : sel === i ? 'sel' : sel != null ? 'dim' : '',
      aria: D.cards[key].name + (sel === i ? ', picked' : ''),
      pick: () => { if (this.st().taken) return; this.setState({ sel: this.st().sel === i ? null : i }); }
    }));
    v.showTake = sel != null && !s.taken; v.takeX = 340 + (sel || 0) * 216 + 84;
    v.take = () => { this.setState({ taken: true }); };
    v.mustTake = !c.none && !s.taken && sel == null;
    v.hasClue = !!c.clue; v.hasMemory = !!c.memory;
    v.hasCash = !!c.cash; v.cashTag = '[+$' + (c.cash || 0) + ']';
    v.cashX = v.isRoom ? 170 : 160; v.cashY = v.isRoom ? 470 : 472;
    v.hasDrop = !!c.drop && !c.full;
    v.hasHeat = !!c.heat || !!c.heat3; v.heatStamp = c.heat || '[+3 HEAT]'; v.heatX = c.heat3 ? 520 : 1060; v.heatY = c.heat3 ? 300 : 500;
    const fly = s.cont ? 'fly' : '';
    v.clueFly = fly; v.cashFly = fly; v.dropFly = (s.cont || (c.full && Object.keys(cut).length === 0 && false)) ? 'fly' : '';
    // keepsake thread: four carried; the boss's drop joins when you continue... it hangs as a fifth until one is cut
    let kps = KEEP.map(x => Object.assign({}, x));
    if (c.drop) kps.push({ id: 'hook', name: 'cargo hook', src: '__HOOK__' });
    const alive = kps.filter(x => !cut[x.id]).length;
    const mustCut = !!c.full && alive > 4;
    v.mustCut = mustCut;
    v.kps = kps.map((x, i) => ({ x: 20 + i * 60, src: x.src, cls: (cut[x.id] ? 'cut' : '') + (mustCut ? ' can' : ''),
      aria: x.name + (mustCut ? ': cut it loose and leave it behind' : ''),
      cutIt: () => { if (!mustCut || cut[x.id]) return; const n = Object.assign({}, cut); n[x.id] = true; this.setState({ cut: n }); } }));
    v.threadW = 30 + kps.length * 60;
    const ready = (c.none || s.taken) && !mustCut;
    v.showCont = true; v.contCls = ready && !s.cont ? 'lit' : (s.cont ? 'off' : 'off');
    v.contAria = ready ? 'Continue to the map' : (mustCut ? 'Cut one keepsake loose first' : 'Take one card first');
    v.cont = () => { if (!ready || this.st().cont) return; this.setState({ cont: true }); this.later(900, () => this.setState({ done: true })); };
    v.done = !!s.done;
    v.envCls = s.taken ? 'rise' : '';
    v.deckCount = 21 + (s.taken ? 1 : 0);
    let cash = 34 - (c.lost || 0); if (s.cont && c.cash) cash += c.cash; v.cash = cash;
    v.scs = ORDER.map((x, i) => ({ t: SC[x].t, x: 90 + i * 118, on: k === x, cls: k === x ? 'on' : '', go: () => this.go(x) }));
    v.say = s.done ? 'Back to the map.' : s.taken ? 'Card taken.' : '';
    return v;
  }
}
'''
KEEP = [dict(id='lighter', name='The lighter', src=B('6760d2')), dict(id='watch', name='The pocket watch', src=B('cdd0cc')),
        dict(id='notebook', name='The dead informant’s notebook', src=B('ea56a2')), dict(id='clipping', name='The clipping', src=B('270051ea'))]
JS = (JS.replace('__DATA__', json.dumps(DATA)).replace('__KEEP__', json.dumps(KEEP))
      .replace('__PL_ALLEY__', S('pl_alley')).replace('__GR_ALLEY__', S('gr_alley'))
      .replace('__PL_WATER__', S('pl_waterfront')).replace('__GR_WATER__', B('55255766')).replace('__HOOK__', B('381b9c3d')))

page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Screen: reward</title>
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
open(OUT, 'w').write(page)
print('ok', len(page))
