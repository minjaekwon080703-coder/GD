"""Dec 19: the voice's phone slip and the cat's scorched scrap, both from paper scans already in the game.
phone-slip.webp: the 3x5 index card scan (PD), toned to old bone paper, the top edge torn off a pad.
scorch.webp: the case-file paper scan, edges burned (brown to black, a thin dark rim), for the black cat.
Run: python3 tools/art/notes/make_notes.py  (from darkroom/game)"""
import numpy as np
from PIL import Image, ImageFilter

ART = '../art/game'
rng = np.random.default_rng(19)

def noise(h, w, scale):
    small = rng.random((max(2, h // scale), max(2, w // scale)))
    return np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255.0

def edge_dist(h, w):
    y, x = np.mgrid[0:h, 0:w]
    return np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)).astype(float)

# --- the phone slip
card = Image.open(f'{ART}/paper/index-card.webp').convert('RGB').resize((600, 360), Image.LANCZOS)
a = np.asarray(card).astype(float)
g = a.mean(axis=2, keepdims=True)
tone = np.array([228, 214, 182]) / 255.0  # bone
a = g * tone * 0.98 + (a - g) * 0.25      # keep a ghost of the ruled lines
h, w = a.shape[:2]
a *= (0.97 + 0.03 * noise(h, w, 3))[..., None]
d = edge_dist(h, w)
a *= (1 - 0.18 * np.exp(-d / 16))[..., None]  # handled, darker edges
alpha = np.full((h, w), 255, np.uint8)
tear = (10 + 9 * noise(1, w, 6)[0] + 4 * rng.random(w)).astype(int)  # torn off the pad along the top
for x in range(w): alpha[:tear[x], x] = 0; a[tear[x]:tear[x] + 3, x] *= 0.86
Image.fromarray(np.dstack([np.clip(a, 0, 255).astype(np.uint8), alpha])).save(f'{ART}/paper/phone-slip.webp', quality=82)

# --- the scorched scrap
pap = Image.open(f'{ART}/cards/paper-casefile.webp').convert('RGB').resize((640, 360), Image.LANCZOS)
b = np.asarray(pap).astype(float)
gb = b.mean(axis=2, keepdims=True)
b = np.clip(gb * 1.45, 0, 255) * (np.array([232, 220, 192]) / 255.0)
h, w = b.shape[:2]
d = edge_dist(h, w) + 20 * (noise(h, w, 18) - 0.5) + 5 * (noise(h, w, 3) - 0.5)
burn = np.clip(1 - (d - 5) / 26, 0, 1) ** 1.6                    # 1 at the burned edge, 0 inside
brown = np.array([92, 58, 30], float); black = np.array([20, 14, 10], float)
col = b * (1 - burn[..., None] * 0.85) + (brown * burn[..., None] * 0.85)
col = np.where((burn > 0.72)[..., None], black + (col - black) * 0.25, col)
alpha = np.where(d < 4, 0, 255).astype(np.uint8)
alpha = np.asarray(Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)))
Image.fromarray(np.dstack([np.clip(col, 0, 255).astype(np.uint8), alpha])).save(f'{ART}/paper/scorch.webp', quality=82)
print('ok')
