"""Ending frame atlases: every frame of an ending gets its own picture, never shared with another ending.
Sources are public-domain / CC0 photos from Wikimedia Commons (see SOURCES.md beside this file), captured to
/tmp/wm/<key>.png (1040x780). Usage: python3 build.py pruitt  -> art/game/<hero>/end-frames.webp"""
import sys, json
from PIL import Image, ImageOps, ImageFilter
import numpy as np
W, H = 560, 420
# frame list per hero, in ending order then frame order: (source key, crop box as fractions x0,y0,x1,y1 of the 1040x780 capture)
SPEC = {
 'pruitt': {
  'stay-granted': [('parlor5', (.05, .02, .95, .98)), ('papers1', (.25, .5, .62, .86)), ('clk0', (.25, .05, .85, .85)), ('clk0', (.05, .1, .95, .95))],
  'out-of-turn': [('doors2', (0, 0, 1, 1)), ('doors2', (.25, .25, .75, .75)), ('clk1', (.0, .0, 1, 1)), ('cell0', (.02, .05, .98, .95)), ('news2', (.03, .05, .97, .95))],
  'on-retainer': [('desk4', (0, 0, 1, 1)), ('papers4', (.05, .1, 1, .8)), ('study7', (.03, .03, .53, .97)), ('cof6', (.15, .1, 1, .9))],
  'the-friends-name': [('lamp0', (0, 0, .85, 1)), ('fdoor1', (.2, .05, .9, .85)), ('rug0', (0, .1, .6, 1)), ('phone5', (0, 0, 1, 1)), ('tel0', (0, .55, .6, 1)), ('jdoor5', (.02, .05, .98, .95))],
  'pruitt-too-many-loops': [('pier0', (0, 0, 1, 1)), ('news4', (0, .05, 1, 1)), ('glass20', (.4, .4, .8, .8))],
 },
 'john': {
  'cleared': [('j_om2', (.02, .02, .98, .98)), ('j_om1', (.04, .02, .96, .93)), ('j_om1', (.42, .38, .98, .9)), ('j_gate1', (.15, .1, .9, .95))],
  'stopped': [('j_booth1', (.45, .25, .85, .8)), ('j_corner1', (0, .05, 1, 1)), ('j_psta0', (0, 0, 1, 1)), ('j_fog2', (0, .2, .8, 1))],
  'the-last-note': [('j_bar0', (0, .05, 1, 1)), ('j_booth0', (.2, .1, .8, .95)), ('j_bars2', (0, 0, 1, 1)), ('j_bars1', (.15, .03, .85, .93)), ('j_wtel0', (.1, .2, .62, .9)), ('j_sunr0', (0, .1, 1, 1))],
  'took-the-fall': [('j_bars0', (0, 0, 1, 1)), ('j_hand1', (.3, .2, .95, .7)), ('j_gate0', (.15, .2, .95, .9)), ('j_pc1', (.15, .15, 1, .85))],
  'john-too-many-loops': [('j_bars4', (.02, .05, .78, .85)), ('j_bt3', (0, 0, 1, 1)), ('j_whf2', (0, .1, 1, 1))],
 },
 'nora': {
  'strangers-grave': [('n_rail3', (.05, .3, .95, 1)), ('n_city1', (0, .1, 1, 1)), ('n_grave0', (.05, .1, .95, .95))],
  'the-ferry': [('n_slip0', (0, .03, .95, .97)), ('n_tick1', (.1, 0, .36, .26)), ('n_wake4', (0, 0, 1, 1)), ('n_dock0', (.1, .2, .7, .65))],
  'called-in': [('n_steps3', (.25, .3, .85, .95)), ('n_door2', (.05, .25, .95, .95)), ('n_tel4', (.02, .1, .7, .85)), ('n_hall0', (.03, .05, .97, .97))],
  'new-books': [('n_chair3', (.15, 0, .8, 1)), ('n_led1', (.05, .1, .95, .9)), ('n_door1', (.3, .15, 1, .85)), ('n_lamp2', (.35, .2, 1, .95))],
  'he-walks-in': [('n_wh0', (0, .2, 1, 1)), ('n_walk2', (.15, .2, .85, 1)), ('n_steps1', (0, .2, 1, 1)), ('n_hall4', (0, 0, 1, 1)), ('n_tel3', (.1, .05, .9, .95)), ('n_dock1', (0, .25, 1, .85))],
  'nora-too-many-loops': [('n_rail5', (0, .05, .9, .95)), ('n_coin0', (.05, 0, 1, .74)), ('n_uw0', (0, 0, 1, 1))],
 },
 'ray': {
  'wrong-man': [('r_cuff3', (.05, .1, .95, .95)), ('r_cuff4', (.03, 0, .97, .9)), ('r_pen0', (.48, .5, .86, .85)), ('r_watch1', (.2, .1, .8, .9))],
  'fathers-name': [('r_kit1', (0, .05, 1, 1)), ('r_cuff5', (.03, .15, .97, .85)), ('r_door2', (.1, .38, .95, 1)), ('r_tel1', (.1, .05, .9, .95))],
  'like-father': [('r_match0', (.15, 0, 1, 1)), ('r_fire1', (.03, .03, .97, .97)), ('r_badge1', (.5, .15, 1, .7)), ('r_clock0', (0, .22, .26, .58))],
  'two-names': [('r_pst1', (.05, .15, 1, 1)), ('r_type3', (.05, .1, .95, .95)), ('r_steps0', (0, .2, 1, 1)), ('r_type4', (.1, .05, .95, .85)), ('r_door4', (.15, .1, .9, .95)), ('r_sun1', (0, .1, 1, 1))],
  'ray-too-many-loops': [('r_table0', (0, 0, 1, 1)), ('r_cof2', (.2, 0, 1, .9)), ('r_rain1', (0, 0, 1, 1)), ('r_kc4', (.05, .1, .6, .85))],
 },
 'kessler': {
  'confession': [('m_nb2', (.2, .3, 1, 1)), ('k_cst3', (0, .12, 1, 1)), ('k_psd4', (0, 0, 1, 1)), ('g_cap', (0, 0, .6, 1)), ('r_dt0', (.45, .1, 1, .95)), ('m_sun4', (.15, .1, 1, .95))],
  'half-truth': [('u_cc0', (0, .55, .55, 1)), ('v_pen4', (.01, .08, .48, .93)), ('k_press1', (0, 0, .85, .82)), ('t_cg0', (.3, .64, .85, 1))],
  'silenced': [('m_crate5', (0, .08, 1, .8)), ('m_pier2', (0, 0, 1, .88)), ('r_pw1', (.2, .2, .85, .95))],
  'burned': [('r_key0', (.1, 0, .9, 1)), ('r_zip0', (0, 0, 1, 1)), ('o_smk2', (.1, 0, .9, .9)), ('o_clk1', (.25, .2, .7, .8))],
  'new-fixer': [('r_back1', (.3, .25, 1, 1)), ('o_lch4', (.05, 0, .95, .8)), ('s_clk2', (.05, .1, .65, .9))],
  'silent-dawn': [('p_hook0', (0, .05, .45, .6)), ('p_cor1', (0, 0, 1, 1)), ('t_fog3', (0, 0, 1, 1))],
  'too-late': [('s_pol2', (0, 0, 1, 1)), ('s_pol0', (.3, .2, .9, .62)), ('k_psd5', (0, .05, 1, 1)), ('p_court1', (.28, .17, .75, .83))],
  'erased': [('u_sh4', (.1, .3, .85, 1)), ('o_st2', (.2, .3, 1, 1))],
  'too-many-loops': [('u_cal0', (.2, .53, .82, .85)), ('r_dt1', (0, 0, .46, 1)), ('q_door3', (0, 0, 1, 1)), ('s_bar0', (.5, .55, 1, 1))],
  'silent-dawn:walk': [('v_cor0', (0, 0, 1, 1))],   # frame 0 when he walked in instead of hanging up (ending.ts FRAME_ALT)
 },
}
# Cross-link glimpse frames (src/data/crosslinks.ts ENDING_GLIMPSE): appended after the hero's cells; ending.ts puts each one
# at the glimpse's place (second from last before the governor's call frame).
GLIMPSE = {
 'pruitt': [('the-friends-name', 'g_bench', (0, .05, 1, .85))],
 'john': [('the-last-note', 'g_couple', (0, .05, 1, 1))],
 'nora': [('he-walks-in', 'g_typ5', (.15, .05, 1, 1))],
 'ray': [('two-names', 'g_walk1', (.1, .05, .75, .85))],
}
def cell(key, box):
    im = Image.open(f'/tmp/wm/{key}.png').convert('L')
    w, h = im.size; x0, y0, x1, y1 = box
    c = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
    c = ImageOps.fit(c, (W, H), Image.LANCZOS)
    c = ImageOps.autocontrast(c, cutoff=1)
    a = np.asarray(c).astype(float) / 255
    rng = np.random.default_rng(len(key)); a = np.clip(a + rng.normal(0, .02, a.shape), 0, 1)   # film grain
    return Image.fromarray((a * 255).astype('uint8')).convert('RGB')
if __name__ == '__main__':
    hero = sys.argv[1]; spec = SPEC[hero]
    cells = [cell(k, b) for frames in spec.values() for k, b in frames] + [cell(k, b) for _, k, b in GLIMPSE.get(hero, [])]
    cols = 6; rows = (len(cells) + cols - 1) // cols
    at = Image.new('RGB', (cols * W, rows * H))
    for i, c in enumerate(cells): at.paste(c, ((i % cols) * W, (i // cols) * H))
    out = f'/home/user/GD/darkroom/art/game/{hero}/end-frames.webp'; at.save(out, 'WEBP', quality=72, method=6)
    idx = {}; n = 0
    for e, frames in spec.items(): idx[e] = list(range(n, n + len(frames))); n += len(frames)
    for e, k, b in GLIMPSE.get(hero, []): idx[e].insert(len(idx[e]) - 2, n); n += 1
    print(json.dumps({'cols': cols, 'rows': rows, 'cells': idx})); import os; print(os.path.getsize(out))
