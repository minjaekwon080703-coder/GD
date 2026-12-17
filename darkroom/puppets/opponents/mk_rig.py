"""Writes rig_<name>.py for a new street opponent on the dock heavy's skeleton, moves and hand swaps
(swing / grab / take a hit; hands fistN at rest, swingN for swings, openN for grabs).
Usage: python3 mk_rig.py <name> "<Title>" <pieces file> [STAND overrides as python dict text]"""
import sys
name, title, pfile = sys.argv[1:4]
stand = sys.argv[4] if len(sys.argv) > 4 else None
src = open('rig_thug.py').read()
head = src[:src.index('PIECES = {')]
tail = src[src.index('# draw order'):]
head = head.replace('NAME = "thug"', f'NAME = "{name}"').replace(
    '"""Rig for the dock heavy (Kessler\'s first street opponent).', f'"""Rig for the {title.lower()} (Dec 2026 enemy). A collage of public-domain photos (sources in SOURCES.md), built with mk_rig.py.')
tail = tail.replace('TITLE, TAG = "Dock heavy"', f'TITLE, TAG = "{title}"')
if stand:
    tail = tail.replace('STAND = {', 'STAND = {**' + stand + ', **{', 1)
    i = tail.index('STAND = {**'); j = tail.index('\n', i)
    tail = tail[:j] + '}' + tail[j:]
open(f'rig_{name}.py', 'w').write(head + open(pfile).read() + '\n' + tail)
print('wrote', f'rig_{name}.py')
