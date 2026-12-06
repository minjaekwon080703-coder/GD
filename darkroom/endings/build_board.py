"""Builds the Endings board (project/Endings.dc.html) for the Darkroom canvas."""
import random, sys
B = {"confession": "73c1a6307a34a03eea8b32f7ba3caa03", "too_late": "3185e8279c0fe3ea03d4040e3464346b",
     "burned": "9aa449a71fbe9a01a34d411872647e3a", "fixer": "afe374185daeb5bed8d095dbaf72fbad",
     "dawn": "05e422ec9e67a6de5f27df0cca5dea9e", "silenced": "0a84fc2b55b2fc344fd01f4ee69e710a",
     "half_truth": "a1184babc5ac08138da09e9e6ff60244", "loops": "2442ec599ffd2f026d7a575ce486a33e",
     "erased": "cf874cf1ffd60209610dc7c68e2fce1c"}
SIZE = {"confession": (812, 1002), "too_late": (812, 1002), "burned": (812, 1002), "fixer": (812, 1002),
        "dawn": (812, 1002), "silenced": (812, 1002), "half_truth": (828, 982), "loops": (1340, 1078),
        "erased": (812, 1002)}
# key, name, line, x, y, display width, rotation
ITEMS = [
 ("confession", "CONFESSION", "Booking photo. The only white light in the game.", 90, 150, 380, -2.0),
 ("too_late", "TOO LATE", "The same booking photo, a grey dawn. 6 15 A M.", 610, 170, 380, 1.6),
 ("burned", "BURNED", "Lit from below by the burning negative.", 1130, 140, 380, -1.2),
 ("fixer", "THE NEW FIXER", "Red safelight in his eyes.", 90, 810, 380, 1.4),
 ("dawn", "SILENT DAWN", "Looking up into a grey dawn.", 610, 790, 380, -1.8),
 ("silenced", "SILENCED", "His reflection under the pier. The print rippled.", 1130, 820, 380, 2.2),
 ("half_truth", "HALF TRUTH", "The only face in the crowd looking back.", 90, 1470, 380, -1.5),
 ("loops", "TOO MANY LOOPS", "One photo, emptier eyes each frame. Shaw's X.", 560, 1520, 560, 1.0),
 ("erased", "ERASED", "A torn hole where he stood.", 1170, 1480, 360, -2.4),
]
rnd = random.Random(7)
def torn(n=40, j=3.0):
    pts = []
    for i in range(n): pts.append(f"{i*100/n:.1f}% {rnd.uniform(0,j):.1f}%")
    for i in range(n): pts.append(f"{100-rnd.uniform(0,j/3):.1f}% {i*100/n:.1f}%")
    for i in range(n): pts.append(f"{100-i*100/n:.1f}% {100-rnd.uniform(0,j):.1f}%")
    for i in range(n): pts.append(f"{rnd.uniform(0,j/3):.1f}% {100-i*100/n:.1f}%")
    return "polygon(" + ", ".join(pts) + ")"
def tape(x, y, w, rot):
    return (f'<div style="position:absolute;left:{x:.0f}px;top:{y:.0f}px;width:{w}px;height:18px;'
            f'background:rgba(172,172,172,0.55);transform:rotate({rot}deg);clip-path:{torn(10,8)}"></div>')
H = 2160
parts = []
for key, name, line, x, y, w, rot in ITEMS:
    sw, sh = SIZE[key]; h = round(w * sh / sw)
    parts.append(f'<div class="pr" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({rot}deg)">'
                 f'<img src="/_blob/{B[key]}" alt="{name.title()} ending photo" style="width:{w}px;height:{h}px;display:block"></div>')
    parts.append(tape(x + w * 0.5 - 40, y - 8, 80, rnd.uniform(-8, 8)))
    ly = y + h + 22
    parts.append(f'<div class="lab" style="left:{x+10}px;top:{ly}px;transform:rotate({rnd.uniform(-2.5,2.5):.1f}deg)">'
                 f'<div class="nm" style="clip-path:{torn(16,7)}">[{name}]</div>'
                 f'<div class="ln">{line}</div></div>')
html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Endings: Kessler's closing photos</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
@font-face{{font-family:'Boston Traffic';src:url(/_blob/ce5ef62ca2fe6f88d771be8429a4dbf5) format('truetype');font-display:swap}}
@font-face{{font-family:'28 Days Later';src:url(/_blob/51be6e4f21e6ecefb34df48805c5ee32) format('truetype');font-display:swap}}
@font-face{{font-family:'Top Secret';src:url(/_blob/b3f69b1ad8b68795d61ed740e48f7965) format('truetype');font-display:swap}}
body{{margin:0;background:#0c0c0c}}
.pr{{position:absolute;filter:drop-shadow(0.5px 1.2px 0 rgba(0,0,0,0.9)) drop-shadow(0 12px 16px rgba(0,0,0,0.75))}}
.lab{{position:absolute;display:flex;flex-direction:column;align-items:flex-start;gap:8px;filter:drop-shadow(0 4px 5px rgba(0,0,0,0.6))}}
.nm{{padding:8px 16px 6px;background:#b4b4b4;color:#1e1e1e;font-family:'Top Secret','Courier New',monospace;font-size:26px;letter-spacing:1px;line-height:1}}
.ln{{padding:5px 10px;background:#8e8e8e;color:#1c1c1c;font-family:'Courier Prime','Courier New',monospace;font-size:15px;max-width:360px}}
</style>
</helmet>
<div style="position:relative;width:1640px;height:{H}px;overflow:hidden;background:#0e0e0e">
<div style="position:absolute;left:90px;top:40px;transform:rotate(-1.5deg);filter:drop-shadow(0 4px 5px rgba(0,0,0,0.6))"><h1 style="margin:0;padding:10px 20px 8px;background:#bcbcbc;color:#202020;font-family:'Top Secret','Courier New',monospace;font-weight:400;font-size:44px;line-height:1;letter-spacing:2px;clip-path:{torn(20,6)}">[ENDINGS]</h1></div>
<div style="position:absolute;left:400px;top:58px;padding:6px 12px;background:#8e8e8e;color:#1c1c1c;font-family:'Courier Prime','Courier New',monospace;font-size:16px;transform:rotate(1deg)">Every ending closes on a photo of Kessler with his eyes showing. Erased has none.</div>
{chr(10).join(parts)}
<svg aria-hidden="true" width="1640" height="{H}" style="position:absolute;left:0;top:0;pointer-events:none;opacity:0.12;mix-blend-mode:overlay"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"></feTurbulence><feColorMatrix type="saturate" values="0"></feColorMatrix></filter><rect width="1640" height="{H}" filter="url(#g)"></rect></svg>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1640,"height":{H}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
open("pub/project/Endings.dc.html", "w").write(html)
print("ok", H)
