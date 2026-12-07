import sys,json; sys.path.insert(0,'scripts')
import gen_boards as G
ID=json.load(open('scripts/ids.json'))
secs=[
('STARTING DECK  12 CARDS  6 PRINTS','jab lean-in keep-cool matchbook deja-vu lean-on-him'),
('STREET  33','hook body-shot uppercut bar-brawl chase-him-down slip-the-punch clinch one-two combination double-up flurry follow-through last-call pay-in-blood cheap-shot broken-bottle rhythm guard-up pound-away clear-the-room spite grudge play-possum corner-man brass-knuckles boot-to-the-ribs killer-instinct haymaker scar-tissue tire-iron trench-coat lights-out last-round'),
('INTERROGATION  27','cold-stare old-photo hotel-register love-letter bright-lamp press-him read-him spot-the-lie loose-thread let-it-sink-in off-the-record threaten let-him-talk plant-evidence pattern caught-you cross-examine bribe proof-sheet dossier say-that-again breaking-point airtight-case polygraph frame-him press-pass the-whole-story'),
('BOTH  21','brace shake-it-off take-a-breath wrong-crowd old-news borrowed-time rough-him-up twice-told haunted memory-lane nothing-to-lose no-sleep-tonight no-witnesses bad-company look-the-other-way steel-nerves get-mean same-old-song second-take round-and-round second-wind'),
('STATUS CARDS','wound doubt regret smoke envelope'),
]
TW,TH,GAP,COLS=200,141,24,8
W=80+COLS*TW+(COLS-1)*GAP
def tile(k):
    name=k.replace('-',' ').upper()
    if name=='DEJA VU': pass
    return (f'<div style="display: flex; flex-direction: column; gap: 6px; width: {TW}px"><div style="position: relative; width: {TW}px; height: {TH}px; overflow: hidden; background: #1a1a1a; box-shadow: 0 0 0 3px #9a9a9a, 0 8px 12px rgba(0,0,0,0.8)"><img src="/_blob/{ID[k]}" alt="{name.title()} card art" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"></div>'
            f'<div style="{G.DL}; font-size: 14px; letter-spacing: 1px; color: #b0b0b0">{name}</div><div style="{G.CP}; font-size: 10.5px; color: #7f7f7f">card-{k}.webp</div></div>')
y=110; body=''
for h,ks in secs:
    ks=ks.split(); body+=G.head(40,y,h); y+=40
    body+=f'<div style="position: absolute; left: 40px; top: {y}px; display: grid; grid-template-columns: repeat({COLS}, {TW}px); column-gap: {GAP}px; row-gap: 24px">'+''.join(tile(k) for k in ks)+'</div>\n'
    rows=(len(ks)+COLS-1)//COLS; y+=rows*(TH+70)+30
H=y+20
o=G.HEAD.format(title='Card art: every card',w=W,h=H)
o+=G.text(40,26,W-80,'Every photo window in the game: the six starting-deck prints, all 81 reward cards in Card pool.md order, and the two status cards (Wound and Doubt). Each is 352 by 248, exported as card-&lt;name&gt;.webp for the build to drop into the card frame. Printed in two inks (near-black on light-grey paper) as a halftone dot or line screen, cut-outs with torn light-grey borders, nothing lighter than light grey, red only for damage scraps, lies and the case-board string. No eyes anywhere.')
o+=body+G.TAIL.format(w=W,h=H)
open('board/Cards-art.dc.html','w').write(o); print(W,H)
