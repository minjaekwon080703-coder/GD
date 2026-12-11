INK = (0.62, 0.18, 0.12)
def P(src, poly, a, b, ws=1.0, caps=None, border=True, ink=INK, shade=False):
    d = dict(src=src, poly=poly, a=a, b=b, ws=ws, ink=ink, border=border)
    if caps: d["caps"] = caps
    if shade: d["shade"] = True
    return d
def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
EMPTY = lambda: dict(src="230782990.png", poly=[(5, 5), (6, 5), (5, 6)], a=((5, 5), (0, 0)), b=((5, 6), (0, 1)), ws=1.0, ink=INK, border=False)
FB = "230782990.png"
# the eight fists on Stock 230782990 (3000 px cut): (poly, wrist, knuckles)
FISTS = [
    (rect(60, 212, 790, 1000), (740, 606), (90, 606)),
    (rect(1530, 167, 2060, 803), (2000, 606), (1560, 485)),
    (rect(70, 1182, 570, 1515), (515, 1333), (91, 1348)),
    (rect(1525, 924, 2020, 1379), (1970, 1182), (1545, 1151)),
    (rect(60, 1773, 610, 2136), (560, 1970), (91, 1939)),
    (rect(1525, 1560, 2020, 2060), (1970, 1848), (1545, 1788)),
    (rect(55, 2363, 550, 2712), (500, 2545), (76, 2515)),
    (rect(1525, 2318, 2020, 2803), (1970, 2575), (1545, 2560)),
]
def fist(i, pivot, down=66, ws=1.0):
    poly, w, k = FISTS[i]
    return P(FB, poly, (w, pivot), (k, (pivot[0], pivot[1] + down)), ws=ws, caps=[(w, 90)])
