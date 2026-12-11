"""Stack the per-hero ending atlases into fewer files for the game link (512-file cap).
frames-a = Pruitt (rows 0-3) + John (rows 4-7); frames-b = Ray (rows 0-3) + Nora (rows 4-8).
Kessler keeps his own file. ending.ts FRAME_PACK maps each hero file to (pack, cell offset).
Usage: python3 pack.py  (after build.py)"""
from PIL import Image
A = '/home/user/GD/darkroom/art/game/'
for out, heroes in (('frames-a', ['pruitt', 'john']), ('frames-b', ['ray', 'nora'])):
    ims = [Image.open(f'{A}{h}/end-frames.webp').convert('RGB') for h in heroes]
    at = Image.new('RGB', (3360, sum(i.height for i in ims))); y = 0
    for i in ims: at.paste(i, (0, y)); y += i.height
    at.save(f'{A}endings/{out}.webp', 'WEBP', quality=74, method=6); print(out, at.size)
