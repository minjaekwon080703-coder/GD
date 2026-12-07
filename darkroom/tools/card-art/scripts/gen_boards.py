import json, sys
sys.path.insert(0,'scripts'); from polys import TORN, CUT, HALF
ID=json.load(open('scripts/ids.json')); B=lambda k:'/_blob/'+ID[k]
HEAD='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Courier+Prime&amp;display=swap" rel="stylesheet">
<style>
@font-face{{font-family:'Boston Traffic';src:url(/_blob/ce5ef62ca2fe6f88d771be8429a4dbf5) format('truetype');font-display:swap}}
@font-face{{font-family:'28 Days Later';src:url(/_blob/51be6e4f21e6ecefb34df48805c5ee32) format('truetype');font-display:swap}}
@font-face{{font-family:'Top Secret';src:url(/_blob/b3f69b1ad8b68795d61ed740e48f7965) format('truetype');font-display:swap}}
body{{margin:0;background:#0d0d0d}}
</style>
</helmet>
<div style="position: relative; width: {w}px; height: {h}px; overflow: hidden; background: #0d0d0d; color: #9d9d9d; font-family: 'Courier Prime', 'Courier New', monospace">
<h1 style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; margin: 0">{title}</h1>
'''
TAIL='''</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
TS="font-family: 'Top Secret', 'Courier New', monospace"
BT="font-family: 'Boston Traffic', 'Courier New', monospace"
DL="font-family: '28 Days Later', 'Courier New', monospace"
CP="font-family: 'Courier Prime', 'Courier New', monospace"
def stamp(t,size=21,color='#151515',rot=-4):
    return f'<span style="{TS}; font-size: {size}px; line-height: 1; color: {color}; display: inline-block; transform: rotate({rot}deg); opacity: 0.92; white-space: nowrap">{t}</span>'
def clock(mins, size=28, ink='#151515', nxt=False):
    dash=' stroke-dasharray="4 3"' if nxt else ''
    ticks=''.join(f'<line x1="{14+11*c}" y1="{14+11*s_}" x2="{14+8.6*c}" y2="{14+8.6*s_}" stroke="{ink}" stroke-width="1.6"></line>' for c,s_ in [(0,-1),(1,0),(0,1),(-1,0)])
    lbl=f'clock stamp: costs {mins} minutes'+(' next turn' if nxt else '')
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 28 28" role="img" aria-label="{lbl}" style="flex: none; transform: rotate(6deg); opacity: 0.9">'
            f'<circle cx="14" cy="14" r="12.2" fill="none" stroke="{ink}" stroke-width="2"{dash}></circle>{ticks}'
            f'<text x="14" y="18.6" text-anchor="middle" font-size="12" fill="{ink}" style="{TS}">{mins}</text></svg>')
PAPER={
 'newsprint':dict(edge='#b0b0b0',bg=B('silver-paper'),img='/_blob/d65e1671b35410d662b94876c9834d50',ink='#151515',type='#262626',inset=2),
 'photo':dict(edge='#1c1c1c',ink='#b2b2b2',type='#a3a3a3',inset=1),
 'silver':dict(edge='linear-gradient(135deg, #54575b 0%, #a6a8ab 22%, #63666a 44%, #9c9fa2 66%, #4f5256 86%, #8d9093 100%)',ink='#151515',type='#2a2a2a',inset=6),
}
def card(name,cost,typ,rules,art,paper='newsprint',edge='torn',clk=None,keys=(),rot=1.2,label='',note=''):
    poly={'torn':TORN,'cut':CUT,'half':HALF}[edge]
    P=PAPER[paper]
    edgebg=P['edge'] if (edge!='half' or paper=='silver') else f'linear-gradient(90deg, {P["edge"]} 50%, #1c1c1c 50%)'
    if paper=='newsprint':
        surface=f'<img src="/_blob/d65e1671b35410d662b94876c9834d50" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover">'
        win=f'<div style="position: relative; width: 176px; height: 124px; flex: none; overflow: hidden; background: #1a1a1a"><img src="{art}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"></div>'
    elif paper=='photo':
        surface='<div style="position: absolute; inset: 0; background: #a9a9a9"></div><div style="position: absolute; inset: 6px; background: #262626"></div>'
        win=f'<div style="position: relative; width: 176px; height: 124px; flex: none; overflow: hidden; background: #1a1a1a"><img src="{art}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"></div>'
    else: # silver print: toned silver gelatin
        surface=('<div style="position: absolute; inset: 0; box-shadow: inset 0 0 0 1px rgba(30,30,30,0.7), inset 2px 2px 0 rgba(168,170,173,0.45), inset -2px -2px 0 rgba(20,20,20,0.5); z-index: 2; pointer-events: none"></div>'+f'<img src="{B("silver-paper")}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover">'
                 '<div style="position: absolute; inset: 0; background: linear-gradient(128deg, rgba(160,162,165,0) 32%, rgba(160,162,165,0.22) 46%, rgba(160,162,165,0) 60%)"></div>'
                 '<div style="position: absolute; right: 12px; bottom: 12px; width: 30px; height: 30px; border-radius: 50%; box-shadow: inset 1px 1px 1px rgba(0,0,0,0.45), inset -1px -1px 1px rgba(168,168,168,0.5)"></div>'
                 f'<div style="position: absolute; right: 12px; bottom: 21px; width: 30px; text-align: center; {TS}; font-size: 9px; color: rgba(0,0,0,0); text-shadow: 1px 1px 0 rgba(0,0,0,0.35), -1px -1px 0 rgba(170,170,170,0.4)">D</div>')
        win=(f'<div style="position: relative; width: 176px; height: 124px; flex: none; overflow: hidden; background: #1a1a1a; box-shadow: 0 0 0 1px #2a2a2a, 0 0 0 4px #9c9fa2, 0 0 0 5px #3a3c3f, 0 0 8px rgba(0,0,0,0.6)">'
             f'<img src="{art}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: contrast(1.08)"></div>')
    top=f'<div style="display: flex; align-items: center; gap: 6px; min-height: 30px">{stamp(f"[{cost}]",color=P["ink"])}{clk or ""}<span style="{DL}; font-size: {15 if len(name)>11 else 17}px; line-height: 1.05; color: {P["ink"]}; letter-spacing: 1px">{name}</span></div>'
    kw=''
    if keys: kw='<div style="display: flex; flex-wrap: wrap; column-gap: 6px; row-gap: 3px; margin-top: 1px">'+''.join(stamp(f'[{k}]',13,P['ink'],-0.6) for k in keys)+'</div>'
    body=(f'<div style="position: relative; display: flex; flex-direction: column; gap: 7px; padding: 11px 10px 14px">{top}{win}'
          f'<div style="display: flex; justify-content: space-between; align-items: center"><span style="{BT}; font-size: 12px; letter-spacing: 2px; color: {P["type"]}">{typ}</span></div>{kw}'
          f'<div style="{CP}; font-size: 12px; line-height: 1.36; color: {P["ink"]}">{rules}</div></div>')
    c=(f'<div style="display: flex; flex-direction: column"><div style="transform: rotate({rot}deg)"><div style="position: relative; width: 200px; height: 300px; filter: drop-shadow(0 9px 11px rgba(0,0,0,0.85))">'
       f'<div style="position: absolute; inset: 0; background: {edgebg}; clip-path: {poly}"></div>'
       f'<div style="position: absolute; inset: {P["inset"]}px; overflow: hidden; clip-path: {poly}">{surface}{body}</div></div></div>')
    if label: c+=f'<div style="width: 200px; margin-top: 18px; display: flex; flex-direction: column; gap: 5px"><div style="{BT}; font-size: 15px; letter-spacing: 2px; color: #b0b0b0">{label}</div><div style="{CP}; font-size: 11.5px; line-height: 1.4; color: #8f8f8f">{note}</div></div>'
    return c+'</div>'
def text(x,y,w,t,size=13,color='#8f8f8f',font=CP):
    return f'<div style="position: absolute; left: {x}px; top: {y}px; width: {w}px; {font}; font-size: {size}px; line-height: 1.5; color: {color}">{t}</div>\n'
def head(x,y,t): return f'<div style="position: absolute; left: {x}px; top: {y}px; {BT}; font-size: 20px; letter-spacing: 2px; color: #b0b0b0">{t}</div>\n'

# ---------- Board 1: silver print and clock stamp ----------
W1,H1=1640,1010
o=HEAD.format(title='Card template: silver print and clock stamp',w=W1,h=H1)
o+=text(40,26,1500,'The two December 6 pieces for the card template. <b>Silver print</b> (top tier) is toned silver gelatin: mid-grey metallic stock with a faint silvering mottle at the edges, a slow sheen that never gets lighter than light grey, a broad silvered border (a brushed-metal band, light and dark in stripes, never lighter than light grey), the photo in the finest screen inside a raised silver mount line, and an embossed blind stamp in the bottom corner. <b>The clock stamp</b> is a round dark-ink rubber stamp beside the Nerve cost: a clock ring with four ticks and the minutes inside. A dashed ring means the minutes are paid next turn (Borrowed time). It is never red, so it never reads as the night clock&#39;s red next-hit stamp.')
o+=head(40,118,'SILVER PRINT')
row='<div style="position: absolute; left: 40px; top: 160px; display: flex; gap: 28px; align-items: flex-start">'
row+=card('BREAKING POINT',4,'PRESSURE','Damage equal to the Composure the suspect has already lost this fight, +10.','/_blob/f0947fe90d3e569a96b21788f179bda8',paper='photo',edge='cut',keys=('BURN',),rot=-1.4,label='PHOTO PAPER',note='Rare, for comparison: dark stock, light-grey border, light type.')
row+=card('AIRTIGHT CASE',4,'HABIT','Your Evidence cards cancel any lie, whatever its tag. Draw 2 Evidence cards from your draw pile.','/_blob/4239cdb2482b342edc7bc4fa5bcdcbd4',paper='silver',edge='cut',rot=1.1,label='SILVER PRINT  CUT',note='Top tier. Mid-grey metallic stock, dark type, the blind stamp bottom right.')
row+=card('ROUND AND ROUND',2,'ECHO','Every card you play this turn echoes next turn.',B('deja-vu'),paper='silver',edge='half',keys=('BURN',),rot=-0.8,label='SILVER PRINT  BOTH',note='The silvering mottles the edge and the sheen runs across the stock; it stays grey.')
row+=card('FRAME HIM',2,'PRESSURE','The suspect loses half their remaining Composure.','/_blob/1174012e1de831d05b2e196ef41ddc67',paper='silver',edge='cut',keys=('BURN',),rot=1.6,label='SILVER PRINT  DIRTY',note='The Dirty stain is added on top by the game as Guilt rises (see Threaten on the Card template board).')
# swatch
row+=('<div style="display: flex; flex-direction: column"><div style="position: relative; width: 300px; height: 300px; overflow: hidden; box-shadow: 0 9px 16px rgba(0,0,0,0.8)">'
      f'<img src="{B("silver-paper")}" alt="" style="position: absolute; inset: 0; width: 100%; height: 150%; object-fit: cover"></div>'
      f'<div style="width: 300px; margin-top: 18px; display: flex; flex-direction: column; gap: 5px"><div style="{BT}; font-size: 15px; letter-spacing: 2px; color: #b0b0b0">THE STOCK</div><div style="{CP}; font-size: 11.5px; line-height: 1.4; color: #8f8f8f">Silver paper close up. Darkest #535353 at the silvered rim, lightest #a3a3a3 in the sheen: a step above photo paper, never white.</div></div></div>')
row+='</div>\n'
o+=row
o+=head(40,560,'CLOCK STAMP')
row='<div style="position: absolute; left: 40px; top: 602px; display: flex; gap: 28px; align-items: flex-start">'
row+=card('PAY IN BLOOD',0,'STRIKE','12 damage.',B('pay-in-blood'),edge='torn',clk=clock(6),rot=1.3,label='TIME COST 6',note='The minutes you pay to play it, stamped beside the Nerve cost.')
row+=card('BORROWED TIME',0,'CALM','Prevent 12 minutes now.',B('trench-coat'),edge='half',clk=clock(4,nxt=True),rot=-1.6,label='NEXT TURN',note='A dashed ring: the minutes are paid next turn.')
# hand-size comparison
cmp=(f'<div style="display: flex; flex-direction: column; gap: 14px; width: 520px">'
     f'<div style="{BT}; font-size: 15px; letter-spacing: 2px; color: #b0b0b0">AT HAND SIZE</div>'
     '<div style="display: flex; gap: 22px; align-items: flex-start">'
     '<div style="width: 140px; height: 210px; overflow: hidden"><div style="transform: scale(0.7); transform-origin: 0 0">'
     +card('PAY IN BLOOD',0,'STRIKE','12 damage.',B('pay-in-blood'),edge='torn',clk=clock(6),rot=0)+'</div></div>'
     f'<div style="display: flex; flex-direction: column; gap: 16px; padding-top: 4px">'
     f'<div style="display: flex; align-items: center; gap: 12px">{clock(6,40)}<span style="{CP}; font-size: 12px; color: #8f8f8f">On the card: dark ink, round, a clock ring. At 0.7 scale the 6 still reads.</span></div>'
     f'<div style="display: flex; align-items: center; gap: 12px"><span style="{TS}; font-size: 22px; color: #8a1f1d; transform: rotate(-4deg); display: inline-block">[-5]</span><span style="{CP}; font-size: 12px; color: #8f8f8f">The night clock&#39;s next-hit stamp, for contrast: red, square brackets, no ring. They never meet on one surface.</span></div>'
     '</div></div></div>')
row+=cmp+'</div>\n'
o+=row
o+=TAIL.format(w=W1,h=H1)
open('board/Cards-silver-clock.dc.html','w').write(o)

# ---------- Board 2: card art ----------
start=[('jab','JAB','Kessler&#39;s side-on fist over a torn street strip.'),('lean-in','LEAN IN','His pointing hand over a dark interview room.'),('keep-cool','KEEP COOL','The lighter, his own keepsake.'),('matchbook','MATCHBOOK','The torn matches from Moreau&#39;s studio.'),('deja-vu','DEJA VU','The Jab print as a photo negative, double exposed: the echo.'),('lean-on-him','LEAN ON HIM','A collar in the dark.')]
street=[('hook','HOOK'),('body-shot','BODY SHOT'),('uppercut','UPPERCUT'),('bar-brawl','BAR BRAWL'),('chase-him-down','CHASE HIM DOWN'),('slip-the-punch','SLIP THE PUNCH'),('clinch','CLINCH'),('one-two','ONE TWO'),('combination','COMBINATION'),('double-up','DOUBLE UP'),('flurry','FLURRY'),('follow-through','FOLLOW THROUGH'),('last-call','LAST CALL'),('pay-in-blood','PAY IN BLOOD'),('cheap-shot','CHEAP SHOT'),('broken-bottle','BROKEN BOTTLE'),('trench-coat','TRENCH COAT')]
TW,TH=264,186; GAP=28; COLS=6
def tile(k,name,note=''):
    if k in ID: img=f'<img src="{B(k)}" alt="{name.title()} card art" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover">'
    else: img=f'<div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; {CP}; font-size: 12px; color: #6f6f6f; text-align: center; padding: 20px; box-sizing: border-box">[PHOTO NEEDED]<br>a bottle neck to license</div>'
    return (f'<div style="display: flex; flex-direction: column; gap: 8px; width: {TW}px"><div style="position: relative; width: {TW}px; height: {TH}px; overflow: hidden; background: #1a1a1a; box-shadow: 0 0 0 3px #9a9a9a, 0 8px 12px rgba(0,0,0,0.8)">{img}</div>'
            f'<div style="{DL}; font-size: 16px; letter-spacing: 1px; color: #b0b0b0">{name}</div>'
            f'<div style="{CP}; font-size: 11px; color: #7f7f7f">card-{k}.webp{(" · "+note) if note else ""}</div></div>')
def grid(x,y,items):
    out=f'<div style="position: absolute; left: {x}px; top: {y}px; display: grid; grid-template-columns: repeat({COLS}, {TW}px); column-gap: {GAP}px; row-gap: 30px">'
    return out+''.join(tile(*it) for it in items)+'</div>\n'
W2=40*2+COLS*TW+(COLS-1)*GAP
rows_s=2; rows_t=3
H2=118+ (TH+90)*1 + 70 + (TH+90)*rows_t + 40
o=HEAD.format(title='Card art: starting deck and street',w=W2,h=H2)
o+=text(40,26,W2-80,'The photo-window collages, at twice the window size (352 by 248, shown here at 264 by 186), exported as card-&lt;name&gt;.webp for the build to drop into the card frame. Printed from the parts bin and the Stock photos already licensed: Kessler&#39;s and the dock heavy&#39;s puppet pieces, the night map&#39;s stop prints, the title screen&#39;s strips, the fight screen&#39;s keepsakes. Nothing is lighter than light grey; red appears only as damage scraps (Body shot, Pay in blood). Broken bottle waits for a photo.')
o+=head(40,90,'STARTING DECK  12 CARDS  6 PRINTS')
o+=grid(40,130,[(k,n,'') for k,n,_ in start])
y2=130+TH+90
o+=head(40,y2,'NEWSPRINT STREET CARDS  17')
o+=grid(40,y2+40,[(k,n) for k,n in street])
o+=TAIL.format(w=W2,h=H2)
open('board/Cards-art.dc.html','w').write(o)
print(W2,H2)
