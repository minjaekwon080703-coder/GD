"""Prints Darkroom's backdrop strips (street fight places and interrogation rooms) as torn halftone / line-screen paper.
Same printer as puppets/kessler/scripts/strips.py: two inks, near-black on light-grey paper, torn edge with a light-grey fibre rim."""
import os, sys, random
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw
RAW = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/bd/raw'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/bd/out'
PREV = sys.argv[3] if len(sys.argv) > 3 else '/home/claude/bd/prev'
INK, BORDER = 9.0, 176

def torn_mask(w, h, seed, amp=10, step=6):
    r = random.Random(seed); pts = []
    x = 0
    while x < w: pts.append((x, r.uniform(0, amp))); x += step * r.uniform(0.5, 1.5)
    y = 0
    while y < h: pts.append((w - r.uniform(0, amp * 0.6), y)); y += step * r.uniform(0.5, 1.5)
    x = w
    while x > 0: pts.append((x, h - r.uniform(0, amp))); x -= step * r.uniform(0.5, 1.5)
    y = h
    while y > 0: pts.append((r.uniform(0, amp * 0.6), y)); y -= step * r.uniform(0.5, 1.5)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return m

def printed(img, fb, top, screen, c=6.0, paper=158.0, gain=1.0, chan=None):
    a = np.asarray((img.getchannel(chan) if chan else ImageOps.grayscale(img)).filter(ImageFilter.GaussianBlur(0.8)), dtype=np.float32)
    t0 = np.percentile(a, 100 * fb); t1 = np.percentile(a, 100 * top)
    dark = np.clip((1 - np.clip((a - t0) / max(1, t1 - t0), 0, 1)) * gain, 0, 1)
    h, w = a.shape; gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    if screen == 'lines':
        ink = np.clip(c / 2 * np.sqrt(dark) * 1.05 - np.abs((gy % c) - c / 2) + 0.5, 0, 1)  # horizontal rules
    else:
        u = (gx + gy) / 1.4142; v = (gx - gy) / 1.4142
        du = (u % c) - c / 2; dv = (v % c) - c / 2
        ink = np.clip(c * 0.74 * np.sqrt(dark) - np.sqrt(du * du + dv * dv) + 0.5, 0, 1)
    ink = np.maximum(ink, np.clip((t0 - a) / 3 + 0.5, 0, 1))
    return Image.fromarray(np.clip(paper - (paper - INK) * ink, 0, 255).astype(np.uint8))

def fit(im, size):
    """crop the given box to the target aspect, centred"""
    w, h = im.size; tw, th = size; ta = tw / th
    if w / h > ta: nw = int(h * ta); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = int(w / ta); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return im.resize(size, Image.LANCZOS)

def strip(src, crop, size, seed, fb, top, screen, name, paper=158.0, c=6.0, gain=1.0, amp=14, chan=None):
    im = fit(Image.open(os.path.join(RAW, 'AdobeStock_%s.jpeg' % src)).convert('RGB').crop(crop), size)
    g = printed(im, fb, top, screen, c=c, paper=paper, gain=gain, chan=chan); w, h = size
    m = Image.new('L', size, 0); m.paste(torn_mask(w - 24, h - 24, seed, amp=amp, step=7), (12, 12))
    out = Image.new('RGBA', size, (BORDER, BORDER, BORDER, 0)); out.putalpha(torn_mask(w, h, seed + 1, amp=amp - 2, step=5))
    out.alpha_composite(Image.merge('RGBA', (g, g, g, m)))
    out.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=80)
    out.convert('RGB').resize((w // 3, h // 3)).save(os.path.join(PREV, name + '.jpg'))
    print(name, size)

SKY, PLACE, GROUND, WALL = (1340, 250), (1320, 370), (1330, 120), (1320, 440)

# --- the sky strip, by hour: the city in fog, darker early, thinner toward dawn (paper never past light grey)
for hr, fb, top, paper, gain, seed in (('1am', 0.42, 0.985, 150, 1.15, 201), ('3am', 0.32, 0.975, 158, 1.0, 202), ('5am', 0.18, 0.96, 172, 0.78, 203)):
    strip('265803726', (0, 330, 520, 475), SKY, seed, fb, top, 'dots', 'sky_' + hr, paper=paper, gain=gain, c=7.0)

# --- street places (middle strip, line screen like the title screen's wall strips) and their ground strips (dots)
strip('612229559', (0, 690, 1662, 1143), PLACE, 211, 0.30, 0.97, 'lines', 'pl_waterfront')
strip('201591631', (560, 400, 1688, 790), PLACE, 221, 0.35, 0.985, 'lines', 'pl_docks')
strip('201591631', (560, 640, 1688, 900), GROUND, 222, 0.30, 0.97, 'dots', 'gr_docks')
strip('300939914', (0, 180, 1592, 660), PLACE, 231, 0.40, 0.99, 'lines', 'pl_alley')
strip('300939914', (200, 820, 1400, 1150), GROUND, 232, 0.35, 0.985, 'dots', 'gr_alley')
strip('946229678', (0, 140, 1688, 640), PLACE, 241, 0.30, 0.97, 'lines', 'pl_bar')
strip('220854921', (0, 760, 1966, 967), GROUND, 242, 0.30, 0.97, 'dots', 'gr_bar')
strip('266757530', (0, 820, 1125, 1250), PLACE, 251, 0.25, 0.96, 'lines', 'pl_hill')
strip('266757530', (0, 1400, 1125, 1689), GROUND, 252, 0.25, 0.96, 'dots', 'gr_hill')
strip('483196732', (0, 0, 1688, 470), PLACE, 261, 0.30, 0.97, 'lines', 'pl_market')
strip('300939914', (0, 900, 900, 1194), GROUND, 262, 0.35, 0.985, 'dots', 'gr_market')
strip('364310281', (0, 60, 1592, 560), PLACE, 271, 0.25, 0.96, 'lines', 'pl_precinct')
strip('300939914', (600, 1050, 1592, 1140), GROUND, 272, 0.25, 0.96, 'dots', 'gr_precinct')
strip('457759961', (0, 280, 1688, 760), PLACE, 281, 0.40, 0.99, 'lines', 'pl_stage')
strip('457759961', (0, 880, 1688, 1125), GROUND, 282, 0.35, 0.985, 'dots', 'gr_stage')

# --- interrogation rooms and bars: one back-wall strip each (line screen)
strip('176135831', (0, 330, 1690, 1010), WALL, 301, 0.12, 0.96, 'lines', 'wall_studio', chan='R')  # the safelight's red read as light, as a red-blind print would
strip('364729883', (0, 40, 1592, 760), WALL, 302, 0.30, 0.975, 'lines', 'wall_hotelbar')
strip('219523596', (0, 120, 1622, 900), WALL, 303, 0.25, 0.96, 'lines', 'wall_courier')
strip('723779619', (0, 215, 1688, 800), WALL, 304, 0.45, 0.99, 'lines', 'wall_jazz')
strip('338830552', (0, 420, 1688, 1125), WALL, 305, 0.40, 0.99, 'lines', 'wall_chapel')
strip('220854921', (0, 60, 1966, 700), WALL, 306, 0.30, 0.97, 'lines', 'wall_pub')
