"""Paints out the gloved hands, the right forearm and the loose hair over the shoulders in the black-coat
photo (Adobe Stock 313121087), filling each patch from the coat around it, so the torso and skirt pieces
are plain coat. Run in the kit folder: python3 clean_body.py (writes *_clean.png next to the cut-out)."""
import cv2, numpy as np
from PIL import Image
SRC = 'sources/cutouts/AdobeStock_313121087_black-coat_cutout.png'
im = np.array(Image.open(SRC).convert('RGBA')).astype(np.float32)
rgb = im[:, :, :3]; a = im[:, :, 3]; H, W = a.shape
m = np.zeros((H, W), np.uint8)
polys = [[(515, 500), (560, 485), (600, 455), (700, 465), (700, 580), (560, 585), (510, 575)],
         [(545, 690), (600, 660), (650, 650), (705, 660), (705, 725), (640, 748), (555, 752), (540, 715)],
         [(675, 615), (770, 600), (770, 715), (690, 712)],
         [(500, 375), (560, 372), (560, 440), (500, 450)], [(655, 370), (790, 380), (790, 470), (655, 440)]]
for p in polys: cv2.fillPoly(m, [np.array(p, np.int32)], 255)
valid = ((m == 0) & (a > 200)).astype(np.float32)
fill = np.zeros_like(rgb)
for s in (18, 40, 90):
    num = cv2.GaussianBlur(rgb * valid[:, :, None], (0, 0), s); den = cv2.GaussianBlur(valid, (0, 0), s)[:, :, None]
    f = num / np.maximum(den, 1e-4)
    fill = np.where((fill.sum(2, keepdims=True) == 0) & (den > 0.05), f, fill)
n = np.random.default_rng(2).normal(0, 2.5, rgb.shape)
soft = np.clip(cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 3) * 1.5, 0, 1)[:, :, None]
out = rgb * (1 - soft) + (fill + n) * soft
Image.fromarray(np.dstack([out, np.maximum(a, (m > 0) * 255)]).clip(0, 255).astype(np.uint8)).save(SRC.replace('_cutout', '_clean'))
