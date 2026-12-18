"""Split the licensed black cat photo (Adobe Stock 592264072, art/game/props/cat.webp) into a body with dark eyes
and an eye layer (white, alpha = how lit the eye is), so the game can tint the eyes by Guilt (yellow -> orange-red)."""
import numpy as np
from PIL import Image
SRC = 'art/game/props/cat.webp'
im = np.array(Image.open(SRC).convert('RGBA')).astype(np.float32)
h, w = im.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
EYES = [(53.5, 85.0, 12.5, 9.5), (95.5, 91.0, 12.0, 8.5)]  # cx, cy, rx, ry
inside = np.zeros((h, w), np.float32)
for cx, cy, rx, ry in EYES:
    d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
    inside = np.maximum(inside, np.clip((1.25 - d) / 0.5, 0, 1))
lum = im[..., :3].mean(-1)
lit = np.clip((lum - 70) / 90, 0, 1) * inside
body = im.copy()
body[..., :3] *= (1 - 0.85 * lit)[..., None]
Image.fromarray(body.clip(0, 255).astype(np.uint8)).convert('LA').convert('RGBA').save('art/game/props/cat-body.webp', quality=90)
eyes = np.zeros((h, w, 4), np.float32)
eyes[..., :3] = 255
eyes[..., 3] = (lit ** 0.8) * 255
Image.fromarray(eyes.astype(np.uint8)).save('art/game/props/cat-eyes.webp', lossless=True)
print('ok', w, h)

# The paw it puts on a card: the left foreleg, cut at the elbow (the cut end fades), reaching down onto the card.
leg = Image.open('art/game/props/cat-body.webp').convert('RGBA').crop((0, 236, 50, 356))
a = np.array(leg).astype(np.float32)
fade = np.clip(np.arange(a.shape[0]) / 26.0, 0, 1)[:, None]  # the cut end fades out
a[..., 3] *= fade * np.clip((a.shape[1] - 1 - np.arange(a.shape[1])) / 9.0, 0, 1)[None, :]
paw = Image.fromarray(a.astype(np.uint8))
paw.convert('LA').convert('RGBA').save('art/game/props/cat-paw.webp', quality=90)
print('paw', paw.size)

# The cat's scrap: the same photographed manila tag as the tutorial notes, darkened to black paper.
tag = np.array(Image.open('art/game/paper/cash-tag.webp').convert('RGBA')).astype(np.float32)
lum = tag[..., :3].mean(-1, keepdims=True)
tag[..., :3] = np.clip(lum * 0.16 + np.array([6, 5, 4]), 0, 255)
Image.fromarray(tag.astype(np.uint8)).save('art/game/paper/cash-tag-black.webp', quality=90)
