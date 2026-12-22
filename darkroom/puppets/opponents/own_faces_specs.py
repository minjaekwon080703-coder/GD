"""John's and Pruitt's own street enemies (Dec 22, 2026): cut points per man, new mixes of photos already in src/
(heads and props made by own_heads.py). Run: python3 own_faces_specs.py [names], then cut.py / new_faces_board.py as for the others."""
import subprocess, sys
from auto import *
import importlib
from PIL import Image
R = {n: importlib.import_module('rig_' + n).PIECES for n in 'bagman bookie cleaner coathalf collector doorman dogman fence listman powder sharp tail thug torch'.split()}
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
if __name__ == '__main__':
    for k, (t, p) in S.items():
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        open(f'/tmp/ph/p_{k}.py', 'w').write('PIECES = ' + repr(p) + '\n')
        subprocess.run(['python3', 'mk_rig.py', k, t, f'/tmp/ph/p_{k}.py', '{}', 'slim'], check=True)
