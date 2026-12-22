"""The other four heroes' own street enemies (Dec 22, 2026): cut points per man, new mixes of photos already in src/
(heads and props made by own_heads.py). Run: python3 own_faces_specs.py [names], then cut.py / new_faces_board.py as for the others."""
import subprocess, sys
from auto import *
import importlib
from PIL import Image
R = {n: importlib.import_module('rig_' + n).PIECES for n in 'bagman bookie boxer cleaner coathalf collector doorman dogman fence listman moreau powder preacher sharp tail tallman thug torch vice watchman'.split()}
take = lambda r, *ks: {k: dict(R[r][k]) for k in ks}
ARMS = ['upperF', 'foreF', 'upperN', 'foreN']; LEGS = ['thighF', 'shinF', 'thighN', 'shinN']; HANDS = ['fistF', 'fistN', 'swingN', 'openN']


def face(name, neck, crown, flip=False, crown_to=(430, 98)):
    w, h = Image.open(f'src/k_{name}.png').size
    return head(f'k_{name}.png', [(-40, -40), (w + 40, -40), (w + 40, h + 40), (-40, h + 40)], neck, crown, flip=flip, crown_to=crown_to)


def prop(name, a, b, da, db, w=None):
    im = Image.open(f'src/k_{name}.png'); x0, y0, x1, y1 = im.getbbox()
    return dict(src=f'k_{name}.png', poly=[(x0 - 20, y0 - 20), (x1 + 20, y0 - 20), (x1 + 20, y1 + 20), (x0 - 20, y1 + 20)], a=(a, (NW[0] + da[0], NW[1] + da[1])),
                b=(b, (NW[0] + db[0], NW[1] + db[1])), ws=1.0, flip=False, border=True, smooth=(5, 1.4), ink=(.42, .26, .18))


def slim(r, *ks):
    """The dock heavy's own limbs, moved onto the narrower shoulders."""
    J = dict(upperF=(FS, FE), foreF=(FE, FW), upperN=(NS, NE), foreN=(NE, NW), fistF=(FW,), fistN=(NW,), swingN=(NW,), openN=(NW,))
    out = {}
    for k in ks:
        p = dict(R[r][k]); a, b = p['a'], p['b']
        if len(J[k]) == 2: p['a'], p['b'] = (a[0], J[k][0]), (b[0], J[k][1]); p['ws'] = p.get('ws', 1) * .85
        else:
            q = J[k][0]; p['b'] = (b[0], (q[0] + b[1][0] - a[1][0], q[1] + b[1][1] - a[1][1])); p['a'] = (a[0], q)
        out[k] = p
    return out


legs_long = lambda: take('tail', *LEGS)
S = {}
S['temperance'] = ('Temperance man', dict(head=face('temperance', (330, 735), (270, 10)), torso=dict(R['sharp']['torso']), **take('doorman', *ARMS, 'fistF', 'fistN'), **take('tail', 'swingN', 'openN'), **legs_long()))
S['spender'] = ('Big spender', dict(head=face('spender', (320, 645), (300, 8)), **take('collector', 'torso', *ARMS), **take('tail', 'fistF', 'swingN', 'openN'),
    fistN=prop('mug', (440, 330), (440, 1100), (0, 6), (-14, 128)), **take('doorman', *LEGS)))
S['bounty'] = ('Bounty man', dict(head=face('bounty', (410, 755), (370, 10)), torso=dict(R['tail']['torso']), **take('torch', *LEGS),
    **take('listman', *ARMS), **take('tail', 'fistF', 'swingN', 'openN'), fistN=prop('cuffs', (330, 20), (330, 740), (0, -4), (0, 150))))
S['bottles'] = ('Bottle thrower', dict(head=face('bottles', (300, 660), (330, 8)),
    torso=torso('t_braces.png', [(560, 800), (380, 880), (300, 1000), (290, 1500), (330, 2000), (330, 2150), (1040, 2150), (1060, 1700), (1080, 1000), (1000, 900), (820, 820)], (660, 830), (680, 1900), ws=.8),
    **slim('thug', *ARMS, 'fistF', 'swingN', 'openN'), fistN=prop('bottle', (330, 20), (330, 1440), (0, -4), (0, 200)), **take('listman', *LEGS)))
S['twice'] = ('Man you see twice', dict(head=face('twice', (330, 590), (300, 8)), torso=dict(R['bookie']['torso']), **take('listman', *ARMS), **take('tail', *HANDS), **take('sharp', *LEGS)))
S['heckler'] = ('Heckler', dict(head=face('heckler', (330, 750), (280, 8)),
    torso=dict(torso('n_tweedcap.png', [(470, 300), (330, 320), (250, 430), (235, 700), (320, 800), (300, 1050), (840, 1050), (880, 900), (860, 500), (810, 330), (660, 265), (590, 340)], (560, 320), (560, 960), ws=.85),
        inpaint=[[(300, 580), (550, 560), (560, 720), (500, 820), (300, 830)], [(610, 1030), (830, 1000), (840, 1134), (610, 1134)]]),
    **take('dogman', *ARMS), **take('tail', *HANDS), **take('bookie', *LEGS)))
S['windmill'] = ('Windmill', dict(head=face('windmill', (250, 545), (300, 8), flip=True), torso=dict(R['coathalf']['torso']), **take('powder', *ARMS), **slim('powder', 'fistF', 'swingN', 'openN'),
    fistN=dict(R['powder']['swingN']), **take('sharp', *LEGS)))
S['loudmouth'] = ('Loudmouth', dict(head=face('loudmouth', (320, 740), (240, 8)), torso=dict(R['torch']['torso'], inpaint=[[(355, 550), (440, 550), (440, 665), (355, 665)]]), **take('doorman', *LEGS), **take('torch', 'upperF', 'foreF', 'upperN', 'foreN', 'fistF', 'swingN'), fistN=dict(R['tail']['fistN']), openN=dict(R['tail']['openN'])))
S['server'] = ('Process server', dict(head=face('server', (330, 700), (330, 8)), torso=dict(R['listman']['torso']), **take('cleaner', 'upperF', 'foreF', *LEGS), **take('fence', 'upperN', 'foreN'), **take('tail', 'fistF', 'openN'),
    fistN=prop('papers', (400, 30), (400, 1010), (0, -4), (-6, 150)), swingN=dict(R['bagman']['fistN'])))
S['client'] = ('Old client', dict(head=face('client', (330, 655), (260, 8)), torso=dict(R['fence']['torso']), **take('bookie', *ARMS, *LEGS), **take('tail', *HANDS)))
# ---- Ray's six
COPTOP = lambda **o: torso('x_cop.png', [(165, 300), (115, 335), (92, 400), (108, 560), (100, 700), (92, 832), (210, 850), (352, 835), (352, 700), (345, 520), (352, 400), (330, 345), (290, 305), (235, 318)], (235, 318), (232, 640), **o)
S['russo'] = ('Patrolman Russo', dict(head=face('russo', (560, 1075), (530, 10), flip=True), torso=COPTOP(ws=.95), **take('vice', *ARMS, *LEGS), **take('tail', 'fistF', 'swingN', 'openN'), fistN=dict(R['vice']['fistN'])))
S['bogus'] = ('Bogus cop', dict(head=face('bogus', (560, 1290), (600, 10), flip=True), torso=COPTOP(ws=.8), **take('listman', *ARMS), **take('bookie', *LEGS), **take('tail', *HANDS)))
S['iaman'] = ('Internal Affairs man', dict(head=face('iaman', (600, 1165), (600, 10)), torso=dict(R['sharp']['torso']), **take('bagman', *ARMS), **take('preacher', *LEGS), **take('tail', 'fistF', 'openN'), fistN=dict(R['bagman']['fistN']), swingN=dict(R['tail']['swingN'])))
S['sergeant'] = ('Sergeant', dict(head=face('sergeant', (370, 800), (350, 10)), torso=dict(R['vice']['torso'], ws=1.02), **take('cleaner', *ARMS), **take('vice', *LEGS), **take('tail', *HANDS)))
S['rookie'] = ('Rookie', dict(head=face('rookie', (640, 1025), (640, 10)), torso=COPTOP(ws=.72), **take('vice', *ARMS), **take('sharp', *LEGS), **take('doorman', 'fistF', 'fistN'), **take('tail', 'swingN', 'openN')))
S['palooka'] = ('Palooka', dict(head=face('palooka', (380, 815), (400, 10)), torso=torso('t_braces.png', [(560, 800), (380, 880), (300, 1000), (290, 1500), (330, 2000), (330, 2150), (1040, 2150), (1060, 1700), (1080, 1000), (1000, 900), (820, 820)], (660, 830), (680, 1900), ws=1.15, flip=True),
    **take('powder', *ARMS), **slim('powder', 'fistF', 'swingN', 'openN'), fistN=dict(R['powder']['swingN']), **take('doorman', *LEGS)))
# ---- Nora's seven
S['deadbeat'] = ('Deadbeat', dict(head=face('deadbeat', (430, 880), (430, 10)), **take('dogman', 'torso', *LEGS), **take('bookie', *ARMS), **take('tail', *HANDS)))
S['oldmoney'] = ('Old money', dict(head=face('oldmoney', (430, 1130), (450, 10)), torso=dict(R['preacher']['torso']), **take('fence', *ARMS), **take('doorman', 'fistF'), fistN=dict(R['fence']['fistN']), **take('tail', 'swingN', 'openN'), **take('cleaner', *LEGS)))
S['dealer'] = ('Card dealer', dict(head=face('dealer', (430, 800), (400, 10), flip=True), torso=dict(R['coathalf']['torso']), **take('moreau', *ARMS), **take('tail', 'fistF', 'swingN', 'openN'), fistN=dict(R['bookie']['fistN']), **take('listman', *LEGS)))
S['banker'] = ('Card banker', dict(head=face('banker', (440, 850), (480, 10)), torso=dict(R['bookie']['torso']), **take('listman', *ARMS), **take('tail', 'fistF', 'swingN', 'openN'), fistN=dict(R['sharp']['fistN']), **take('preacher', *LEGS)))
S['lookout'] = ('Card lookout', dict(head=face('lookout', (400, 925), (480, 10)), torso=dict(R['tail']['torso']), **take('dogman', *ARMS), **take('tail', *HANDS), **take('torch', *LEGS)))
S['rivalbook'] = ('Rival bookkeeper', dict(head=face('rivalbook', (430, 1060), (440, 10)), torso=dict(R['moreau']['torso'], b=((1515, 1540), (424, 535)), ws=.5), **take('moreau', *ARMS), **take('tail', 'fistF', 'swingN', 'openN'), fistN=prop('ledger', (400, 30), (400, 1280), (0, -4), (-6, 172)), **take('bookie', *LEGS)))
S['wetcoat'] = ('Man in the wet coat', dict(head=face('wetcoat', (370, 880), (370, 10)), **take('tallman', 'torso', *ARMS), **take('cleaner', *HANDS), **take('vice', *LEGS)))
if __name__ == '__main__':
    for k, (t, p) in S.items():
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        open(f'/tmp/ph/p_{k}.py', 'w').write('PIECES = ' + repr(p) + '\n')
        subprocess.run(['python3', 'mk_rig.py', k, t, f'/tmp/ph/p_{k}.py', '{}', 'slim'], check=True)
